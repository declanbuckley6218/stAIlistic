### Conceptual Class Diagram (NO AI)

```mermaid
classDiagram
    direction TB

    class AppUser{
        -userid
        +name
        +email
        -password
    }
    class ClothingItem (wardrobe){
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
    class OutfitClothingItems (junction table for many to many){
        +outfit_id
        +item_id
        +outfit_item_id
        
    }

    AppUser --> ClothingItem (wardrobe) : Owns & Uploads
    AppUser --> Outfit : Creates
    Outfit --> OutfitClothingItems (junction table for many to many) : Contains
    ClothingItem (wardrobe) --> OutfitClothingItems (junction table for many to many) : Is apart of
```


### Outfitter Detailed UML Class Diagram (NO AI)
```mermaid 
classDiagram
    direction TB

    class OutfitterClient {
        -OutfitInterface[] outfits
        -boolean loading
        -string searchQuery
        -string selectedStyle
        -string selectedEvent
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

### Detailed Class Diagrams - Wardrobe and Outfitter (NO AI)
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