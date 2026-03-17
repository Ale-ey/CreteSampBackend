# testingType Format Change

## Summary

The `testingType` array in scheduled tests API now returns data in protocol-compatible format.

## Field Mapping

| From (Booking) | To (Protocol) | Type   |
| -------------- | ------------- | ------ |
| `name`         | `type`        | string |
| `quantity`     | `count`       | number |

---

## Full Sample Response (All Test Types Selected)

```json
{
  "success": true,
  "data": {
    "scheduledTests": [
      {
        "bookingId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        "samplerId": 1,
        "samplerName": "Lars Sundesson",
        "bookingStatus": "active",

        "orderNumber": "ORD-2025-001",
        "arbetsplatsNumber": "APL-12345",
        "arbetsplatsAddress": "Storgatan 1, 111 23 Stockholm",
        "kundName": "Byggföretag AB",
        "provningType": "construction",
        "testingType": [
          { "type": "Tryckhållfasthet kuber", "count": 6 },
          { "type": "Frostbeständighet kuber", "count": 3 },
          { "type": "Lufthalt", "count": 1 },
          { "type": "Temperaturmätning", "count": 1 },
          { "type": "Sättmått", "count": 1 },
          { "type": "Urvaskningsprov", "count": 1 }
        ],
        "extraInfo": "Kontakta platschef Johan vid ankomst. Parkering på baksidan.",
        "provtagningsdatum": "2025-01-30",
        "startTime": "07:00",
        "endTime": "15:00",
        "location": "Hammarby",

        "createdAt": "2025-01-28T10:00:00.000Z",
        "updatedAt": "2025-01-28T10:00:00.000Z",
        "cancelledBy": null,
        "cancelledAt": null
      }
    ]
  },
  "count": 1
}
```

---

## Available Test Types

| ID            | Display Name            | Has Quantity |
| ------------- | ----------------------- | ------------ |
| `compressive` | Tryckhållfasthet kuber  | Yes          |
| `freeze`      | Frostbeständighet kuber | Yes          |
| `air`         | Lufthalt                | No (count=1) |
| `temperature` | Temperaturmätning       | No (count=1) |
| `slump`       | Sättmått                | No (count=1) |
| `washout`     | Urvaskningsprov         | No (count=1) |

---

## Usage

The mobile app can now directly use `testingType` from the scheduled test response to pre-fill the protocol creation form without any transformation.
