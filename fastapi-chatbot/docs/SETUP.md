# 사전 준비

## 필수 도구

- Python 3.11 이상 권장
- VS Code 및 Python 환경 설정
- SQLite CLI는 선택 사항

## 환경 생성

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

## 실행

```bash
uvicorn app.main:app --reload
```

## 테스트

```bash
pip install -r requirements-dev.txt
pytest -q
```

## 권장 개발 순서

1. 계약 문서 읽기
2. 담당 폴더 선택
3. 기존 뼈대에 작은 기능 단위로 구현
4. 테스트 작성
5. README 또는 개발 계획 갱신
