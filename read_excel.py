import subprocess
import sys

# 尝试使用 pandas 读取 Excel
try:
    import pandas as pd
    df = pd.read_excel('文件/2026 年项目.xlsx')
    print("=== 数据概览 ===")
    print(f"行数：{len(df)}")
    print(f"列数：{len(df.columns)}")
    print(f"\n列名：{df.columns.tolist()}")
    print(f"\n前 5 行数据:")
    print(df.head().to_string())
except ImportError:
    print("pandas 未安装，尝试使用其他方法...")
    # 使用 openpyxl 直接读取
    try:
        import openpyxl
        wb = openpyxl.load_workbook('文件/2026 年项目.xlsx')
        print(f"工作表：{wb.sheetnames}")
        ws = wb.active
        print(f"\n行数：{ws.max_row}")
        print(f"列数：{ws.max_column}")
        print(f"\n表头:")
        headers = [cell.value for cell in ws[1]]
        print(headers)
        print(f"\n前 5 行数据:")
        for row_idx in range(2, min(7, ws.max_row + 1)):
            row_data = [cell.value for cell in ws[row_idx]]
            print(row_data)
    except ImportError:
        print("openpyxl 也未安装")
        print("请运行：pip install pandas openpyxl")
except Exception as e:
    print(f"读取 Excel 文件时出错：{e}")
