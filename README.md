# School Menu Calendar

A Next.js web app and CLI tool to fetch school lunch menus from myschoolmenus.com.

## Web App (Vercel)

### Development

```bash
npm install
npm run dev
```

Visit http://localhost:3000 to view the menu in your browser.

### Production

```bash
npm run build
npm start
```

### Deploy to Vercel

```bash
vercel
```

The app includes:
- **API Route**: `/api/menu?year=2025&month=10` - Returns JSON menu data
- **Calendar Feed**: `/api/calendar?year=2025&month=10` - Returns iCal/ICS file
- **Web UI**: Displays the JSON with controls to select year/month

## CLI Tool

### Usage

```bash
# Build the CLI
npm run build:cli

# Fetch current month
npm run start:cli

# Fetch specific month
npm run start:cli 2025 10

# Or use the compiled script directly
node dist/cli.js 2025 10
```

## Output Format

```json
{
  "2025-10-01": {
    "date": "2025-10-01",
    "dayOfWeek": "Wednesday",
    "categories": {
      "Lunch Entree": [
        "Chicken Corndog",
        "Yogurt Combo"
      ],
      "Vegetables": [
        "Red/Orange Veggies"
      ]
    }
  }
}
```

## Development

```bash
# Build
npm run build

# Run tests
npm test

# Watch mode for tests
npm run test:watch

# Type checking
npm run type-check

# Linting
npm run lint        # Auto-fix
npm run lint:check  # Check only

# Format code
npm run format
```

## Pre-commit Hooks

This project uses [Lefthook](https://github.com/evilmartians/lefthook) to run checks before committing:

- Type checking
- Linting
- Tests

Hooks are automatically installed when you run `npm install` (via the `prepare` script).

## Configuration

Default configuration (Terrace Park Elementary, Edmonds School District):
- Organization ID: 213
- Site ID: 1593
- Menu ID: 114620

To use different values, modify the `MenuFetcher` constructor options in `src/cli.ts`.

## API

The script uses the My School Menus API:

```
https://www.myschoolmenus.com/api/organizations/{orgId}/menus/{menuId}/year/{year}/month/{month}/date_overwrites
```

## License

ISC
