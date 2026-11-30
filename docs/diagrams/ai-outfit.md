# AI Outfit Generation - Design Diagrams

Issue #42. Code: `CreateOutfitDialogue.tsx`, `outfitterActions.ts`, `outfitAiService.ts`, `WardrobeDatabaseService.ts`.

## 1. Conceptual class diagram

```mermaid
classDiagram
    class User
    class Wardrobe
    class ClothingItem {
        name
        type
        color
        tags
    }
    class Occasion
    class AIStylist
    class Outfit {
        name
        description
        style
        event
    }
    User "1" --> "1" Wardrobe : owns
    Wardrobe "1" --> "M" ClothingItem : contains
    User "1" --> "1" Occasion : picks
    AIStylist ..> Occasion : reads
    AIStylist ..> Wardrobe : reads
    AIStylist "1" --> "1" Outfit : suggests
    Outfit "1" --> "3..M" ClothingItem : uses
```

## 2. Detailed class diagram

```mermaid
classDiagram
    class CreateOutfitDialogue {
        -occasion: string
        -generating: boolean
        -aiQuestion: string
        -selectedItemIDs: string[]
        -error: string
        -handleGenerate() Promise~void~
        -handleSubmit(e: FormEvent) Promise~void~
    }
    class OutfitterActions {
        +generateOutfit(occasion: string) Promise~OutfitSuggestion~
        +createOutfit(input: SaveOutfitInput) Promise~number~
        -getAuthenticatedUserID() Promise~number~
    }
    class OutfitAiService {
        +suggestOutfit(wardrobe: ClothingItem[], occasion: string) Promise~OutfitSuggestion~
    }
    class WardrobeDatabaseService {
        +getWardrobeItems(userid: number) Promise~ClothingItem[]~
    }
    class OutfitSuggestion {
        +question: string
        +outfitName: string
        +outfitDescription: string
        +outfitStyle: string
        +outfitEvent: string
        +itemIDs: string[]
    }
    CreateOutfitDialogue --> OutfitterActions : calls
    OutfitterActions --> WardrobeDatabaseService : loads wardrobe
    OutfitterActions --> OutfitAiService : calls
    OutfitAiService ..> OutfitSuggestion : creates
```

Layers:

- `CreateOutfitDialogue` is the UI layer.
- `OutfitterActions` and `OutfitAiService` are the application layer.
- `WardrobeDatabaseService` is the persistence layer.

## 3. Sequence diagram - outfit generated

```mermaid
sequenceDiagram
    actor User
    participant CreateOutfitDialogue
    participant OutfitterActions
    participant WardrobeDatabaseService
    participant OutfitAiService
    participant AI as AI Service
    User->>CreateOutfitDialogue: pick occasion, click Generate
    CreateOutfitDialogue->>OutfitterActions: generateOutfit(occasion)
    OutfitterActions->>WardrobeDatabaseService: getWardrobeItems(userid)
    WardrobeDatabaseService-->>OutfitterActions: ClothingItem[]
    OutfitterActions->>OutfitAiService: suggestOutfit(wardrobe, occasion)
    OutfitAiService->>AI: question and wardrobe as text
    AI-->>OutfitAiService: name, description, style, item ids
    OutfitAiService->>OutfitAiService: keep only ids in the wardrobe
    OutfitAiService-->>CreateOutfitDialogue: OutfitSuggestion
    CreateOutfitDialogue-->>User: form filled, question and answer shown
```

## 4. Sequence diagram - not enough items

```mermaid
sequenceDiagram
    actor User
    participant CreateOutfitDialogue
    participant OutfitterActions
    participant WardrobeDatabaseService
    participant OutfitAiService
    User->>CreateOutfitDialogue: pick occasion, click Generate
    CreateOutfitDialogue->>OutfitterActions: generateOutfit(occasion)
    OutfitterActions->>WardrobeDatabaseService: getWardrobeItems(userid)
    WardrobeDatabaseService-->>OutfitterActions: fewer than 3 items
    OutfitterActions->>OutfitAiService: suggestOutfit(wardrobe, occasion)
    OutfitAiService-->>CreateOutfitDialogue: Error "Add at least 3 clothing items to your wardrobe first."
    CreateOutfitDialogue-->>User: show error in the form
```
