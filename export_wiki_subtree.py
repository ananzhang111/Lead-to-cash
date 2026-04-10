#!/usr/bin/env python3
"""
Feishu Wiki 导出脚本 — 将指定子树的文档批量导出为 Word/原始格式并按树状结构保存
支持:
  type 2  → 旧版飞书文档 → 导出为 .docx
  type 11 → 新版飞书文档 → 导出为 .docx
  type 3  → 飞书表格     → 导出为 .xlsx
  type 12 → 上传的 Office 附件 → 直接下载原始文件
"""

import os
import json
import time
import re
import requests
from dotenv import load_dotenv

load_dotenv()

COOKIE_STR = os.environ.get("FEISHU_COOKIE", "")
DOMAIN = "rightmagic.feishu.cn"
SPACE_ID = "6991835669274312732"
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "exports")

HEADERS = {
    "Cookie": COOKIE_STR,
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
    "Referer": f"https://{DOMAIN}/",
}

# obj_type => (export extension, drive type string)
EXPORT_MAP = {
    2:  ("docx", "doc"),    # 旧版飞书文档
    11: ("docx", "docx"),   # 新版飞书文档
    3:  ("xlsx", "sheet"),  # 飞书表格
}
# type 12 = 上传的附件，直接下载
# type 22 = 文件夹，跳过

def sanitize(name):
    return re.sub(r'[\\/:"*?<>|]', "_", name).strip()

def get_csrf_token():
    for part in COOKIE_STR.split(";"):
        part = part.strip()
        if part.startswith("_csrf_token="):
            val = part.split("=", 1)[1].strip()
            # csrf header uses only the part before the '-'
            return val
    return ""

def build_path(node):
    parts = [sanitize(p) for p in node["folder_path"].split("/") if p]
    # Don't double-add title for folders (they organize, we don't create a file for them)
    return os.path.join(OUTPUT_DIR, *parts)

def create_export_task(obj_token, obj_type_str, extension):
    """Trigger Feishu internal export task, returns ticket or None."""
    csrf = get_csrf_token()
    headers = {
        **HEADERS,
        "x-csrftoken": csrf,
        "Content-Type": "application/json",
        "Origin": f"https://{DOMAIN}",
    }
    payload = {
        "token": obj_token,
        "type": obj_type_str,
        "file_extension": extension,
        "event_source": "6",
    }
    url = f"https://{DOMAIN}/space/api/export/create/"
    try:
        resp = requests.post(url, json=payload, headers=headers)
        data = resp.json()
        if data.get("code") == 0:
            ticket = data.get("data", {}).get("ticket")
            return ticket
        else:
            print(f"      ✗ Export task failed: code={data.get('code')} msg={data.get('msg')}")
            return None
    except Exception as e:
        print(f"      ✗ Exception creating export task: {e}")
        return None

def poll_export_task(ticket, obj_token, obj_type_str, max_retries=30, interval=2):
    """Poll until export is done, returns file_token or None."""
    url = f"https://{DOMAIN}/space/api/export/result/{ticket}?token={obj_token}&type={obj_type_str}"
    for attempt in range(max_retries):
        try:
            resp = requests.get(url, headers=HEADERS)
            data = resp.json()
            if data.get("code") == 0:
                result = data.get("data", {}).get("result", {})
                job_status = result.get("job_status")
                if job_status == 0:  # Done
                    file_token = result.get("file_token")
                    return file_token
                elif job_status in (1, 2, None):  # Processing or unknown
                    print(f"      ... polling ({attempt+1}/{max_retries}), job_status={job_status}")
                    time.sleep(interval)
                    continue
                else:
                    print(f"      ✗ Export job failed with job_status={job_status}")
                    return None
            else:
                print(f"      ✗ Poll API error: code={data.get('code')} msg={data.get('msg')}")
                return None
        except Exception as e:
            print(f"      ✗ Exception polling task: {e}")
            return None
    print(f"      ✗ Timeout after {max_retries} retries")
    return None

def download_by_file_token(file_token, filepath):
    """Download exported file using its file_token via the box/stream endpoint."""
    url = f"https://{DOMAIN}/space/api/box/stream/download/all/{file_token}"
    try:
        resp = requests.get(url, headers=HEADERS, stream=True, allow_redirects=True)
        if resp.status_code == 200:
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, "wb") as f:
                for chunk in resp.iter_content(chunk_size=8192):
                    f.write(chunk)
            size = os.path.getsize(filepath)
            if size > 100:
                return True
            os.remove(filepath)
            print(f"      ✗ File too small ({size} bytes)")
            return False
        else:
            print(f"      ✗ Download failed HTTP {resp.status_code}")
            return False
    except Exception as e:
        print(f"      ✗ Exception downloading by file_token: {e}")
        return False

def download_file_from_url(download_url, filepath):
    """Download a file from URL to filepath."""
    try:
        resp = requests.get(download_url, headers=HEADERS, stream=True)
        if resp.status_code == 200:
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, "wb") as f:
                for chunk in resp.iter_content(chunk_size=8192):
                    f.write(chunk)
            return True
        else:
            print(f"      ✗ Download failed: {resp.status_code}")
            return False
    except Exception as e:
        print(f"      ✗ Exception downloading: {e}")
        return False

def download_attachment(wiki_token, obj_token, filepath):
    """Download type=12 (uploaded Office file) via box/stream/download endpoint."""
    url = f"https://{DOMAIN}/space/api/box/stream/download/all/{obj_token}"
    try:
        resp = requests.get(url, headers=HEADERS, stream=True, allow_redirects=True)
        if resp.status_code == 200:
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, "wb") as f:
                for chunk in resp.iter_content(chunk_size=8192):
                    f.write(chunk)
            size = os.path.getsize(filepath)
            if size > 100:  # Sanity check
                return True
            else:
                os.remove(filepath)
                print(f"      ✗ File too small ({size} bytes), trying wiki download...")
                return download_attachment_via_wiki(wiki_token, obj_token, filepath)
        else:
            print(f"      ✗ Attachment download failed: {resp.status_code}, trying wiki download...")
            return download_attachment_via_wiki(wiki_token, obj_token, filepath)
    except Exception as e:
        print(f"      ✗ Exception downloading attachment: {e}")
        return False

def download_attachment_via_wiki(wiki_token, obj_token, filepath):
    """Fallback: get download URL from wiki file API."""
    url = f"https://{DOMAIN}/space/api/wiki/v2/file/?wiki_token={wiki_token}&space_id={SPACE_ID}"
    try:
        resp = requests.get(url, headers=HEADERS)
        data = resp.json()
        if data.get("code") == 0:
            dl_url = data.get("data", {}).get("url")
            if dl_url:
                return download_file_from_url(dl_url, filepath)
        print(f"      ✗ Wiki file API returned: {data.get('msg')}")
        return False
    except Exception as e:
        print(f"      ✗ Exception in wiki file API: {e}")
        return False

def export_node(node, index, total):
    """Process one node: export or download as appropriate."""
    title = node["title"]
    obj_type = node["obj_type"]
    obj_token = node["obj_token"]
    wiki_token = node["wiki_token"]
    folder_path = node["folder_path"]

    prefix = f"[{index}/{total}]"

    # Skip folders (type 22) — they are just containers
    if obj_type == 22:
        print(f"{prefix} ⏭  Folder: {title} (skipped)")
        return "skip"

    # Determine output directory and filename
    parts = [sanitize(p) for p in folder_path.split("/") if p]
    out_dir = os.path.join(OUTPUT_DIR, *parts) if parts else OUTPUT_DIR
    os.makedirs(out_dir, exist_ok=True)

    # Determine extension
    if obj_type in EXPORT_MAP:
        ext, type_str = EXPORT_MAP[obj_type]
        fname = f"{sanitize(title)}.{ext}"
        filepath = os.path.join(out_dir, fname)

        if os.path.exists(filepath):
            print(f"{prefix} ✓  Already exists: {filepath}")
            return "skip"

        print(f"{prefix} ⚙  Exporting [{obj_type}] '{title}' → {ext}")

        # Create export task
        ticket = create_export_task(obj_token, type_str, ext)
        if not ticket:
            return "fail"

        # Poll for completion — returns file_token
        time.sleep(2)
        file_token = poll_export_task(ticket, obj_token, type_str)
        if not file_token:
            return "fail"

        # Download using file_token
        success = download_by_file_token(file_token, filepath)
        if success:
            print(f"      ✓  Saved: {filepath}")
            return "ok"
        return "fail"

    elif obj_type == 12:
        # Uploaded Office file - detect extension from title
        if "." in title:
            fname = sanitize(title)
        else:
            fname = f"{sanitize(title)}.docx"
        filepath = os.path.join(out_dir, fname)

        if os.path.exists(filepath):
            print(f"{prefix} ✓  Already exists: {filepath}")
            return "skip"

        print(f"{prefix} ⬇  Downloading attachment [{obj_type}] '{title}'")
        success = download_attachment(wiki_token, obj_token, filepath)
        if success:
            print(f"      ✓  Saved: {filepath}")
            return "ok"
        return "fail"

    else:
        print(f"{prefix} ⚠  Unsupported type={obj_type}: '{title}' — skipping")
        return "skip"

def main():
    flat_list_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "wiki_flat_list.json")
    with open(flat_list_path, "r", encoding="utf-8") as f:
        nodes = json.load(f)

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    total = len(nodes)
    results = {"ok": 0, "fail": 0, "skip": 0}
    failed_nodes = []

    print(f"\n{'='*60}")
    print(f"Starting export of {total} nodes to: {OUTPUT_DIR}")
    print(f"{'='*60}\n")

    for i, node in enumerate(nodes, 1):
        result = export_node(node, i, total)
        results[result] += 1
        if result == "fail":
            failed_nodes.append(node)
        time.sleep(0.5)  # Be polite

    print(f"\n{'='*60}")
    print(f"Export Summary:")
    print(f"  ✓  OK:      {results['ok']}")
    print(f"  ✗  Failed:  {results['fail']}")
    print(f"  ⏭  Skipped: {results['skip']}")
    print(f"{'='*60}")

    if failed_nodes:
        with open("export_failed.json", "w", encoding="utf-8") as f:
            json.dump(failed_nodes, f, indent=2, ensure_ascii=False)
        print(f"\nFailed nodes saved to export_failed.json")

if __name__ == "__main__":
    main()
