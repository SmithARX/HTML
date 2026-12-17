from fastapi import FastAPI

app = FastAPI()


@app.get("/")
async def root():
    return {"message": "Olá, FastAPI!"}


@app.get("/itens/{item_id}")
async def ler_item(item_id: int, busca: str | None = None):
    return {"item_id": item_id, "busca": busca}