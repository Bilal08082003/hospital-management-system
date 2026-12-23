# Testing

Run `npm test` in `server` for HTTP auth and validation checks. `npm run test:db` tests scoped synthetic persistence when `MONGODB_URI` is configured. Run `npm run build` in `client`. Tests must never point to real patient data. Atlas test records use unique synthetic identifiers and scoped cleanup.
