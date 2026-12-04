# Identity Model

## Purpose

Identity owns the registration of users by phone number.
Identity owns sign-in to the App.
Identity leaves the right to move money to Compliance.

## Essential Language

- **Login:** The sign-in identity that a user gets when the user registers with a phone number.

## Aggregate Roots

| Aggregate Root | Definition | Consistency boundary |
|---|---|---|
| Login | The sign-in identity of one registered user. | The phone number of the user and the right to sign in. |

## Business Rules

### Login

- **Registration:** When a user registers with a phone number, a Login for that user comes into existence.
- **Sign-in while frozen:** While the Account of the user is frozen, the Login still lets the user sign in.
