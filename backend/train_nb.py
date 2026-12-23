import os
import json
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score

SEED = 301240037
DATASET_PATH = "../dataset/phishing_urls_raw.csv"

df = pd.read_csv(DATASET_PATH)
df.columns = [c.lower() for c in df.columns]
df = df.dropna(subset=["url", "label"]).drop_duplicates(subset=["url"])
df["url_clean"] = df["url"].astype(str).str.strip().str.lower()
df["target"] = df["label"].apply(lambda x: 1 if str(x).lower() in ["bad", "phishing", "1"] else 0)

X_train, X_test, y_train, y_test = train_test_split(
    df["url_clean"], df["target"], test_size=0.2, random_state=SEED, stratify=df["target"]
)

model = Pipeline([
    ("tfidf", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), max_features=20000)),
    ("nb", MultinomialNB(alpha=0.1))
])

model.fit(X_train, y_train)
y_pred = model.predict(X_test)
print(f"Akurasi Model: {accuracy_score(y_test, y_pred) * 100:.2f}%")
print(classification_report(y_test, y_pred))

joblib.dump(model, "naive_bayes_phishing.pkl")
print("Model tersimpan ke naive_bayes_phishing.pkl")
