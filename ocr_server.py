from flask import Flask, request, jsonify
from PIL import Image
import pytesseract
import os
import tempfile
import subprocess
import glob

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

@app.after_request
def add_cors(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response

@app.route("/")
def home():
    return "Hisobla.uz OCR server ishlayapti!"

@app.route("/ocr", methods=["POST", "OPTIONS"])
def ocr():
    if request.method == "OPTIONS":
        return "", 204

    if "file" not in request.files:
        return jsonify({"error": "Fayl yuborilmadi"}), 400

    file = request.files["file"]
    name = file.filename.lower()

    if not name.endswith((".png", ".jpg", ".jpeg", ".pdf")):
        return jsonify({"error": "PDF, JPG yoki PNG fayl tanlang"}), 400

    try:
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "document")
            file.save(path)

            images = []

            if name.endswith(".pdf"):
                prefix = os.path.join(folder, "page")
                subprocess.run(
                    ["pdftoppm", "-f", "1", "-l", "3",
                     "-r", "180", "-png", path, prefix],
                    check=True, timeout=45,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL
                )
                images = sorted(glob.glob(prefix + "-*.png"))
            else:
                images = [path]

            if not images:
                return jsonify({"error": "PDF sahifasi o‘qilmadi"}), 400

            results = []
            for image_path in images:
                img = Image.open(image_path).convert("RGB")
                results.append(
                    pytesseract.image_to_string(
                        img, lang="uzb+rus+eng"
                    )
                )

            return jsonify({"text": "\n\n".join(results)})

    except subprocess.TimeoutExpired:
        return jsonify({"error": "PDF juda katta yoki sekin qayta ishlanmoqda"}), 500
    except Exception:
        return jsonify({"error": "Hujjatni o‘qishda xatolik. Faylni tekshiring."}), 500

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
