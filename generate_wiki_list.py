
#!/usr/bin/env python3
"""
Feishu Wiki 树状结构导出脚本 — 生成 wiki_flat_list.json 文件
"""

import os
import json
import time
import requests
from dotenv import load_dotenv

load_dotenv()

# --- 从 export_wiki_subtree.py 复制过来的配置 ---
COOKIE_STR = os.environ.get("FEISHU_COOKIE", "")
DOMAIN = "rightmagic.feishu.cn"
SPACE_ID = os.environ.get("FEISHU_SPACE_ID", "6991835669274312732") # 允许通过环境变量覆盖

HEADERS = {
    "Cookie": COOKIE_STR,
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
}
# --- 配置结束 ---

API_URL = f"https://{DOMAIN}/space/api/wiki/v2/tree/get_nodes/"

def get_tree_nodes(space_id, node_token=""):
    """获取指定节点下的子节点列表"""
    params = {
        "space_id": space_id,
        "parent_token": node_token,
    }
    try:
        resp = requests.get(API_URL, params=params, headers=HEADERS)
        resp.raise_for_status()
        data = resp.json()
        if data.get("code") == 0:
            return data.get("data", {}).get("items", [])
        else:
            print(f"✗ API Error: {data.get('msg')}")
            return None
    except requests.exceptions.RequestException as e:
        print(f"✗ HTTP Request Error: {e}")
        if "401" in str(e) or "403" in str(e):
            print("✗ 认证失败，请检查您的 FEISHU_COOKIE 是否正确且未过期。")
        return None
    except json.JSONDecodeError:
        print("✗ Failed to decode JSON from response. Content:")
        print(resp.text)
        return None


def traverse_and_flatten(space_id, node_token, path_parts, flat_list):
    """递归遍历知识库树，并构建扁平化列表"""
    time.sleep(0.5) # Be polite to the server
    nodes = get_tree_nodes(space_id, node_token)

    if nodes is None:
        return

    for node in nodes:
        current_path_parts = path_parts + [node["title"]]
        current_path_str = "/".join(path_parts) # The folder path is the parent's path

        node_info = {
            "wiki_token": node["wiki_token"],
            "obj_token": node["obj_token"],
            "obj_type": node["obj_type"],
            "title": node["title"],
            "folder_path": current_path_str,
        }
        flat_list.append(node_info)
        print(f"  - Found: {current_path_str}/{node['title']}")

        if node.get("has_child", False):
            traverse_and_flatten(space_id, node["wiki_token"], current_path_parts, flat_list)


def main():
    """主函数"""
    if not COOKIE_STR:
        print("✗ 错误：环境变量 FEISHU_COOKIE 未设置。")
        print("  请创建一个 .env 文件，并添加一行：")
        print("  FEISHU_COOKIE="您从浏览器复制的Cookie字符串"")
        return

    print(f"Starting to fetch wiki tree for space_id: {SPACE_ID}")
    flat_list = []
    
    # 从根节点开始遍历
    traverse_and_flatten(SPACE_ID, "", [], flat_list)

    if not flat_list:
        print("\n✗ 未获取到任何文档节点，请检查：")
        print(f"  1. SPACE_ID '{SPACE_ID}' 是否正确。")
        print(f"  2. FEISHU_COOKIE 是否有效。")
        print(f"  3. 您是否有权限访问该知识空间。")
        return

    output_filename = "wiki_flat_list.json"
    with open(output_filename, "w", encoding="utf-8") as f:
        json.dump(flat_list, f, indent=2, ensure_ascii=False)

    print(f"\n{'='*60}")
    print(f"✓ Success! {len(flat_list)} nodes saved to {output_filename}")
    print(f"{'='*60}")


if __name__ == "__main__":
    main()
