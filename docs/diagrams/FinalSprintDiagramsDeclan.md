# AI Portion of outfits was done after my mortion and wasn't apart of my responsibilities so diagrams will not include some AI components not included in the app

### Conceptual Class Diagram

```mermaid
classDiagram
    direction TB

    class AppUser{
        -userid
        +name
        +email
        -password
    }
    class ClothingItem{
        (in wardrobe)
        +Item_id
        +name
        +size
        +image
        +color
        +category
    }

    class Outfit {
        +Outfit_id
        +Name
        +descripton
        +style
        +applicable/intendended event
    }
    class OutfitClothingItems{
        (junction table for many items to many outfits)
        +outfit_id
        +item_id
        +outfit_item_id
        
    }

    AppUser --> ClothingItem : Owns & Uploads
    AppUser --> Outfit : Creates
    Outfit --> OutfitClothingItems : Contains
    ClothingItem --> OutfitClothingItems : Is apart of
```


### Outfitter Detailed UML Class Diagram
```mermaid 
classDiagram
    direction TB

    class OutfitterClient {
        -OutfitInterface[] outfits
        -boolean loading
        -string searchQuery
        -string selectedStyle
        +loadOutfits()
        +filterOutfits()
        +openCreateDialog()
        +openEditDialog(outfitID)
        +deleteOutfit(outfitID)
    }

    class OutfitterController {
        +getOutfits(userID)
        +createOutfit(outfit)
        +updateOutfit(outfitID, outfit)
        +deleteOutfit(outfitID)
    }

    class OutfitterService {
        +getOutfits(userID)
        +createOutfit(outfit)
        +updateOutfit(outfitID, outfit)
        +deleteOutfit(outfitID)
    }

    class CreateOutfitDialogue {
        -string outfitName
        -string outfitDescription
        -string outfitStyle
        -string outfitEvent
        -ClothingItem[] selectedArticles
        +loadWardrobeItems()
        +selectArticle(item)
        +removeArticle(itemID)
        +validateOutfit()
        +submitOutfit()
    }

    class OutfitterCard {
        -OutfitInterface outfit
        +displayOutfit()
        +openOutfitDetails()
        +editOutfit()
        +deleteOutfit()
    }

    class OutfitInterface {
        +number outfitID
        +string outfitName
        +string outfitDescription
        +string outfitStyle
        +string outfitEvent
        +ClothingItem[] outfitArticles
    }

    class ClothingItem {
        +number id
        +string name
        +string brand
        +string color
        +string type
        +string material
        +string size
        +string image
        +string[] tags
    }

    class WardrobeService {
        +getWardrobeItems(userID)
    }

    class OracleConnection {
        +getConnection()
        +closeConnection()
    }

    class OracleDatabase {
        +Outfit
        +OutfitItems
        +ClothingItem
        +AppUsers
    }

    OutfitterClient --> OutfitterController : requests outfit data
    OutfitterClient *-- OutfitterCard : displays
    OutfitterClient *-- CreateOutfitDialogue : opens
    OutfitterClient --> OutfitInterface : maintains

    CreateOutfitDialogue --> WardrobeService : retrieves clothing
    CreateOutfitDialogue --> OutfitInterface : creates

    OutfitterCard --> OutfitInterface : displays

    OutfitterController --> OutfitterService : delegates
    OutfitterService --> OracleConnection : accesses
    OracleConnection --> OracleDatabase : connects to

    OutfitterService --> OutfitInterface : manages
    OutfitInterface "1" o-- "3..4" ClothingItem : contains
    WardrobeService --> OracleDatabase : retrieves clothing
```

### Detailed Class Diagrams - Wardrobe and Outfitter
```mermaid
classDiagram
    class AppUser {
        +number userid
        +string first_name
        +string last_name
        +string email
    }

    class ClothingItem {
        +number id
        +number userid
        +string name
        +string brand
        +string color
        +string type
        +string material
        +string size
        +string image
        +string[] tags
    }

    class OutfitInterface {
        +number outfitID
        +WardrobeArticlesInterface[] outfitArticles
        +string outfitName
        +string outfitDescription
        +string outfitStyle
        +string outfitEvent
    }

    class WardrobeController {
        +getWardrobeItems(userId)
        +updateWardrobeItem(itemId)
        +deleteWardrobeItem(itemId)
    }

    class OutfitterService {
        +getOutfits(userId)
        +createOutfit(outfit)
        +updateOutfit(outfitId)
        +deleteOutfit(outfitId)
    }

    class WardrobeService {
        +getWardrobeItems(userId)
        +updateItem(item)
        +deleteItem(itemId)
    }

    AppUser "1" --> "*" ClothingItem : owns
    AppUser "1" --> "*" OutfitInterface : creates
    OutfitInterface "1" --> "3..4" ClothingItem : contains
    WardrobeController --> WardrobeService : uses
    OutfitterService --> OutfitInterface : manages
    OutfitInterface --> ClothingItem : references
```

### DASHBOARD SEQUENCE DIAGRAM 

```mermaid
sequenceDiagram
    actor User
    participant Dashboard as Dashboard Page
    participant Wardrobe as Wardrobe Page
    participant Outfitter as Outfitter Page
    participant DB as Oracle Database

    User->>Dashboard: Log in / Open Dashboard
    Dashboard->>DB: Retrieve user information
    DB-->>Dashboard: Return user data
    Dashboard-->>User: Display Dashboard

    alt Navigate to Wardrobe
        User->>Dashboard: Select Wardrobe
        Dashboard->>Wardrobe: Open Wardrobe Page
        Wardrobe->>DB: Retrieve clothing items
        DB-->>Wardrobe: Return wardrobe data
        Wardrobe-->>User: Display clothing collection
        User->>Wardrobe: Search / Add / Edit / Delete items
        Wardrobe->>DB: Save changes
        DB-->>Wardrobe: Confirm changes
        Wardrobe-->>User: Update Wardrobe
    else Navigate to Outfitter
        User->>Dashboard: Select Outfitter
        Dashboard->>Outfitter: Open Outfitter Page
        Outfitter->>DB: Retrieve saved outfits
        DB-->>Outfitter: Return outfit data
        Outfitter-->>User: Display outfits
        User->>Outfitter: Create / Edit / Delete outfit
        Outfitter->>DB: Save changes
        DB-->>Outfitter: Confirm changes
        Outfitter-->>User: Update Outfitter
    end

    User->>Dashboard: Return to Dashboard
    Dashboard-->>User: Display Dashboard

```