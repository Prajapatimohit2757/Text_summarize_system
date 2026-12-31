# Chat Summarizer

A web app that turns a pasted conversation into a short summary, using a T5-small model fine-tuned on the SAMSum dialogue dataset.

## Features

- Paste a chat and get its summary
- Copy the summary with one click
- History of the last 10 chats, saved in your browser
- Built-in example chat

## Tech stack

- **Model:** T5-small (Hugging Face Transformers, PyTorch)
- **Backend:** FastAPI, Uvicorn
- **Frontend:** HTML, CSS, JavaScript

## Project structure

```
Text_summary_project/
├── app.py
├── README.md
├── text_summarizer.ipynb
├── saved_summary_model/
└── static/
    ├── index.html
    ├── style.css
    └── script.js
```

## Setup (Windows PowerShell)

1. Create and activate a virtual environment:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

2. Install the libraries:

   ```powershell
   python -m pip install torch transformers fastapi uvicorn sentencepiece
   ```

3. Put the trained model in `saved_summary_model/`. Running the notebook creates it.

4. Start the server:

   ```powershell
   python -m uvicorn app:app --reload
   ```

5. Open http://127.0.0.1:8000

## API

`POST /summarize`

Request:

```json
{ "dialogue": "Amanda: I baked cookies. Do you want some?\nJerry: Sure!" }
```

Response:

```json
{ "summary": "..." }
```

## Model training

| Setting | Value |
|---|---|
| Base model | `t5-small` |
| Dataset | SAMSum |
| Training samples | 4,000 (randomly sampled) |
| Validation samples | 500 (randomly sampled) |
| Epochs | 6 |
| Batch size | 8 |
| Max input / summary length | 512 / 150 tokens |
| Average training loss | 0.904 (padding tokens included) |

## Limitations

- Input longer than 512 tokens is cut off.
- The model is trained on short chats, so results on articles or formal text may be weak.
- Summaries can miss or mix up details, so check important ones.
- Quality has not been measured with ROUGE yet.