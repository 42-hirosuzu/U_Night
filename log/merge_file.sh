#!/usr/bin/env bash
set -euo pipefail

# スクリプトの場所とプロジェクトルート
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
SRC_DIR="${ROOT_DIR}"

# 出力先は ./log/merged.txt
OUTPUT_FILE="${SCRIPT_DIR}/merged.txt"

# 'tree' の存在チェック
if ! command -v tree >/dev/null 2>&1; then
  echo "'tree' コマンドが見つかりませんでした。先にインストールしてください。"
  echo "Debian/Ubuntu: sudo apt-get update && sudo apt-get install tree"
  exit 1
fi

# 既存の出力を消す
rm -f "${OUTPUT_FILE}"

# 1) ディレクトリ構成（src だけを対象）
{
  echo "■■■ Directory Structure ■■■"
  echo "./src"
  (cd "${SRC_DIR}" && tree -I '.git|build|log|html')
  echo ""
  echo "----"
  echo ""
  echo "■■■ File Contents ■■■"
} >> "${OUTPUT_FILE}"

# 2) 各ファイルの中身（src だけを対象）
#    念のため .git / build / log などは src 配下でも除外
(
  cd "${SRC_DIR}"
  find . -type f \
    -not -path "./.git/*" \
    -not -path "./build/*" \
    -not -path "./log/*" \
    -not -path "./images/*" \
  | sort | while IFS= read -r relpath; do
      absfile="${SRC_DIR}/${relpath#./}"
      dir_rel="./src/$(dirname "${relpath#./}")"
      file_name="$(basename "${relpath#./}")"

      {
        echo ""
        echo "Directory: ${dir_rel}"
        echo "File:      ${file_name}"
        echo "---------------------------------"
        cat "${absfile}"
        echo ""
        echo "----"
      } >> "${OUTPUT_FILE}"
    done
)

echo "src 配下のディレクトリ構成とファイル内容を ${OUTPUT_FILE} にまとめました。"
