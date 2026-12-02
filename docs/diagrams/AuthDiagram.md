# Login, Sign up and Logout.

### Issue #36

## 1. Conceptual Class Diagram

```mermaid
classDiagram
    class User {
        name
        email
        password
    }
    class Session {
        userId
    }
    class Wardrobe
    User "1" --> "0..1" Session : logs in with
    User "1" --> "1" Wardrobe : owns
    Session ..> Wardrobe : grants access to
```

# 2. Detailed class diagram

```mermaid
classDiagram
    class Landing {
        -modal: string
        -error: string
        -pending: boolean
        -submit(e: SubmitEvent) Promise~void~
    }
    class AuthActions {
        +signUp(formData: FormData) Promise~AuthResult~
        +logIn(formData: FormData) Promise~AuthResult~
        +logOut() Promise~void~
    }
    class Session {
        +getSession() Promise~SessionData~
        +getCurrentUserId() Promise~number~
        +requireUserId() Promise~number~
    }
    class UserDatabaseService {
        +findUserByEmail(email: string) Promise~DbUser~
        +createUser(name: string, email: string, passwordHash: string) Promise~number~
    }
    class DbUser {
        +id: number
        +name: string
        +email: string
        +passwordHash: string
    }
    class MainLayout {
        +checks session, redirects to / if logged out
    }
    Landing --> AuthActions : calls
    AuthActions --> UserDatabaseService : calls
    AuthActions --> Session : saves / destroys
    MainLayout --> Session : reads
    UserDatabaseService ..> DbUser : returns
```

# 3. Sequence diagram - Sign Up

```mermaid
sequenceDiagram
    actor User
    participant Landing
    participant AuthActions
    participant UserDatabaseService
    participant Database
    participant Session
    User->>Landing: fill name, email, password, click Create Account
    Landing->>AuthActions: signUp(formData)
    AuthActions->>AuthActions: hashes the password
    AuthActions->>UserDatabaseService: createUser(name, email, hash)
    UserDatabaseService->>Database: INSERT INTO AppUsers
    Database-->>UserDatabaseService: new user id
    UserDatabaseService-->>AuthActions: userId
    AuthActions->>Session: save userId in cookie
    AuthActions-->>User: redirect to /dashboard
```

# 4. Sequence Diagram - Log in and Log out

```mermaid
sequenceDiagram
    actor User
    participant Landing
    participant AuthActions
    participant UserDatabaseService
    participant Database
    participant Session
    User->>Landing: enter email and password, click Login
    Landing->>AuthActions: logIn(formData)
    AuthActions->>UserDatabaseService: findUserByEmail(email)
    UserDatabaseService->>Database: SELECT FROM AppUsers
    Database-->>UserDatabaseService: user row
    AuthActions->>AuthActions: compare password with bcrypt
    AuthActions->>Session: save userId in cookie
    AuthActions-->>User: redirect to /dashboard
    User->>AuthActions: click Log out
    AuthActions->>Session: destroy cookie
    AuthActions-->>User: redirect to /
```
