import os
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS

try:
    from openai import OpenAI
    HAS_OPENAI = True
except ImportError:
    HAS_OPENAI = False

app = Flask(__name__)
CORS(app)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "naive_bayes_phishing.pkl")
model = joblib.load(MODEL_PATH) if os.path.exists(MODEL_PATH) else None

def analyze_with_llm(url, nb_prob):
    api_key = os.getenv("GROQ_API_KEY")
    if not HAS_OPENAI or not api_key:
        return (
            f"Analisis LLM (Mode Offline): URL ini memiliki probabilitas phishing "
            f"{nb_prob:.1f}% berdasarkan pola karakter mencurigakan pada model Naive Bayes. "
            f"Set GROQ_API_KEY di terminal sebelum menjalankan app.py untuk mengaktifkan Groq LLM."
        )
    try:
        client = OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1"
        )
        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {
                    "role": "system",
                    "content": "Kamu adalah analis keamanan siber. Jawab singkat dan jelas dalam bahasa Indonesia."
                },
                {
                    "role": "user",
                    "content": (
                        f"Analisis singkat (maksimal 2 kalimat bahasa Indonesia) apakah URL berikut "
                        f"berbahaya atau phishing: {url}. Skor model Naive Bayes adalah {nb_prob:.1f}% phishing."
                    )
                }
            ],
            temperature=0.3,
            max_tokens=150
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"Gagal menghubungi Groq LLM: {str(e)}"

@app.route("/check", methods=["POST"])
def check_url():
    data = request.get_json() or {}
    url = data.get("url", "").strip().lower()
    if not url:
        return jsonify({"error": "URL kosong"}), 400

    if model is not None:
        proba = model.predict_proba([url])[0]
        phishing_prob = float(proba[1] * 100)
        is_phishing = bool(phishing_prob >= 60.0)
    else:
        phishing_prob = 0.0
        is_phishing = False

    if is_phishing or phishing_prob >= 35.0:
        llm_reason = analyze_with_llm(url, phishing_prob)
    else:
        llm_reason = "URL terlihat aman berdasarkan pola karakter Naive Bayes."

    return jsonify({
        "url": url,
        "is_phishing": is_phishing,
        "probability": round(phishing_prob, 2),
        "llm_analysis": llm_reason
    })

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
