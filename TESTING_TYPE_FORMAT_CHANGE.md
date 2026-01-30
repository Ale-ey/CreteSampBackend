# testingType Format Change

## Summary

The `testingType` array in scheduled tests API now returns data in protocol-compatible format.

## Before (SamplerBooking format)

```json
"tests": [
  { "name": "Konsistens", "quantity": 1 },
  { "name": "Luft", "quantity": 1 },
  { "name": "Temperatur", "quantity": 1 }
]
```

## After (Protocol format)

```json
"testingType": [
  { "type": "Konsistens", "count": 1 },
  { "type": "Luft", "count": 1 },
  { "type": "Temperatur", "count": 1 }
]
```

## Field Mapping

| From (Booking) | To (Protocol) | Type   |
| -------------- | ------------- | ------ |
| `name`         | `type`        | string |
| `quantity`     | `count`       | number |
