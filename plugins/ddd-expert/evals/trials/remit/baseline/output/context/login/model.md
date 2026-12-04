# Login Model

## Purpose

Login owns the Login Account that lets a user log in to the app. A freeze of the user's account does not stop login.

## Essential Language

- **Login Account:** The identity that a user logs in with, which the user gets at registration.

## Aggregate Roots

| Aggregate Root | Definition | Consistency boundary |
|---|---|---|
| LoginAccount | The identity of one user for login to the app | One Login Account and its mobile number |

## Business Rules

### LoginAccount

- **Login on registration:** When a user registers with a mobile number, the LoginAccount lets the user log in.
