
import re
from pathlib import Path

import torch
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from transformers import T5ForConditionalGeneration, T5Tokenizer

BASE_DIR = Path(__file__).parent
MODEL_DIR = BASE_DIR / "saved_summary_model"

if torch.backends.mps.is_available():
    device = torch.device("mps")
elif torch.cuda.is_available():
    device = torch.device("cuda")
else:
    device = torch.device("cpu")

tokenizer = T5Tokenizer.from_pretrained(MODEL_DIR)
model = T5ForConditionalGeneration.from_pretrained(MODEL_DIR).to(device)
model.eval()


def clean_data(text: str) -> str:
    # same cleaning as used in training
    text = re.sub(r"\r\n", " ", text)
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"<.*?>", " ", text)
    return text.strip().lower()


def summarize_dialogue(dialogue: str) -> str:
    inputs = tokenizer(
        clean_data(dialogue), max_length=512, truncation=True, return_tensors="pt"
    ).to(device)
    with torch.no_grad():
        output = model.generate(
            input_ids=inputs["input_ids"],
            attention_mask=inputs["attention_mask"],
            max_length=150,
            num_beams=4,
            early_stopping=True,
        )
    return tokenizer.decode(output[0], skip_special_tokens=True)


class DialogueRequest(BaseModel):
    dialogue: str = Field(..., min_length=1, max_length=20000)


app = FastAPI(title="Dialogue Summarizer")
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")


@app.get("/")
def home():
    return FileResponse(BASE_DIR / "static" / "index.html")


@app.post("/summarize")
def summarize(request: DialogueRequest):
    if not clean_data(request.dialogue):
        raise HTTPException(status_code=400, detail="Please enter some dialogue.")
    return {"summary": summarize_dialogue(request.dialogue)}