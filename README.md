# Truth or Deep

Couples intimacy question cards (Truth-style) with three intensity levels:

- **soft** — เบาลง  
- **medium** — ปกติ  
- **hard** — แรงขึ้น  

Questions live in `asset/deep_sex_questions_*.json`.

## Quick start

```bash
npm start
```

Open **http://localhost:3000**

## Test

```bash
npm test
```

## Stack

- Node.js ≥ 20 (ESM), zero dependencies
- Static UI in `public/`
- API: `GET /api/sets`, `GET /api/deck/:soft|medium|hard`
