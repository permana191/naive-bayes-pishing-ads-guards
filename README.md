# PhishGuard NB + AdBlock Extension

## Isi Paket ZIP
- `backend/`: API Flask (`app.py`), script training (`train_nb.py`), model terlatih (`naive_bayes_phishing.pkl`), dan `requirements.txt`.
- `extension/`: Ekstensi Chrome Manifest V3 dengan Auto-Block Phishing dan Ad Blocker (`rules.json`).
- `dataset/`: `phishing_urls_raw.csv` (dataset sampel URL phishing & legitimate untuk simulasi).
- `outputs/`: Hasil preprocessing (`preprocessing_result.csv`, `preprocessing_summary.json`), metrik evaluasi (`evaluation_metrics.json`), dan 5 grafik analisis (`.png`).

## Cara Menjalankan
1. Install dependensi:
   ```powershell
   cd backend
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   python app.py
   ```
2. Buka `chrome://extensions/`, aktifkan **Developer mode**, klik **Load unpacked**, pilih folder `extension/`.
