# SpamPigeon — Dokumentacja techniczna

**Autorzy:** Dawid Dykmański, Wiktor Rakocki, Błażej Badurek

---

## Spis treści

1. [Wstęp](#1-wstęp)
2. [Opis projektu](#2-opis-projektu)
3. [Użyte technologie](#3-użyte-technologie)
4. [Uzasadnienie wyboru technologii](#4-uzasadnienie-wyboru-technologii)
5. [Architektura systemu](#5-architektura-systemu)
6. [Struktura projektu](#6-struktura-projektu)
7. [Opis modułów i ich odpowiedzialności](#7-opis-modułów-i-ich-odpowiedzialności)
8. [Struktura bazy danych](#8-struktura-bazy-danych)
9. [Diagramy UML](#9-diagramy-uml)
10. [Wymagania funkcjonalne](#10-wymagania-funkcjonalne)
11. [Wymagania niefunkcjonalne](#11-wymagania-niefunkcjonalne)
12. [Najważniejsze algorytmy i logika](#12-najważniejsze-algorytmy-i-logika)
13. [Endpointy REST API](#13-endpointy-rest-api)
14. [Komunikacja czasu rzeczywistego (SignalR)](#14-komunikacja-czasu-rzeczywistego-signalr)
15. [Przechowywanie plików (SeaweedFS)](#15-przechowywanie-plików-seaweedfs)
16. [Problemy napotkane podczas implementacji](#16-problemy-napotkane-podczas-implementacji)
17. [Jak uruchomić aplikację](#17-jak-uruchomić-aplikację)
18. [Znane ograniczenia i obszary do poprawy](#20-znane-ograniczenia-i-obszary-do-poprawy)
19. [Słownik pojęć](#21-słownik-pojęć)
20. [Załączniki — mapa plików źródłowych](#22-załączniki--mapa-plików-źródłowych)

---

## 1. Wstęp

Niniejszy dokument stanowi kompleksową dokumentację techniczną systemu **SpamPigeon** — wieloplatformowej aplikacji do komunikacji tekstowej i głosowej, zrealizowanej jako projekt zespołowy na studiach. Dokumentacja opisuje przyjęte rozwiązania projektowe, stos technologiczny wraz z jego uzasadnieniem, architekturę logiczną i fizyczną, model danych, a także sposób uruchomienia oraz eksploatacji systemu.

Celem dokumentu jest przekazanie czytelnikowi pełnego obrazu projektu — od wysokopoziomowych decyzji architektonicznych, przez szczegóły implementacyjne kluczowych modułów, aż po praktyczne instrukcje instalacji i użytkowania. Adresatem dokumentu są zarówno osoby oceniające projekt, jak i nowi członkowie zespołu, którzy mieliby w przyszłości kontynuować rozwój systemu.

Zakres dokumentu obejmuje wszystkie warstwy aplikacji: backend (ASP.NET Core), frontend (Angular), warstwę bazodanową (PostgreSQL z Entity Framework Core) oraz infrastrukturę pomocniczą (SeaweedFS jako rozproszony system plików uruchamiany w Dockerze).

---

## 2. Opis projektu

**SpamPigeon** to aplikacja typu komunikator społecznościowy, łącząca funkcje czatu prywatnego z możliwością tworzenia i zarządzania społecznościami. Koncepcyjnie czerpie z rozwiązań znanych z popularnych komunikatorów (np. Discord, Messenger), ale w wersji zrealizowanej w ramach projektu akademickiego — ze świadomym ograniczeniem zakresu do funkcji kluczowych dla jakości doświadczenia użytkownika.

### 2.1 Problem, który rozwiązuje system

Współcześni użytkownicy potrzebują jednej aplikacji łączącej:

- szybką komunikację 1-na-1 (czat prywatny),
- komunikację grupową w ramach zamkniętej społeczności (serwery/kanały),
- wymianę plików w ramach rozmowy,
- powiadomienia w czasie rzeczywistym o nowych wiadomościach i zaproszeniach.

Typowe rozwiązania komercyjne są zamknięte, narzucają politykę prywatności operatora i często są przeciążone funkcjami reklamowymi. SpamPigeon stanowi prostą, otwartą na rozwój alternatywę, w której kod źródłowy pozostaje w pełni pod kontrolą zespołu.

### 2.2 Kluczowe cechy

- Rejestracja i uwierzytelnianie użytkowników (JWT przechowywany w ciasteczku HTTP-only)
- System znajomych oparty na zaproszeniach wysyłanych po unikalnym nicku
- Czaty prywatne (1:1) z edycją wiadomości, odpowiedziami w wątku oraz załącznikami
- **Nests** — prywatne przestrzenie społecznościowe (odpowiednik „serwera") z dołączaniem przez kod (**JoinCode**)
- Kanały tekstowe i głosowe w obrębie Nestów
- Pełny mechanizm powiadomień w czasie rzeczywistym przez SignalR
- Przechowywanie plików w rozproszonym systemie plików SeaweedFS

### 2.3 Grupa docelowa

System jest pomyślany przede wszystkim jako narzędzie dla zamkniętych grup znajomych (koła naukowe, zespoły projektowe, grupy znajomych), które potrzebują dedykowanej, niezależnej platformy do komunikacji.

---

## 3. Użyte technologie

| Warstwa                    | Technologia                                     | Wersja         | Rola                             |
| -------------------------- | ----------------------------------------------- | -------------- | -------------------------------- |
| Backend — runtime          | .NET                                            | 8.0            | Platforma wykonawcza             |
| Backend — framework        | ASP.NET Core Web API                            | 8.x            | REST API + middleware            |
| Backend — ORM              | Entity Framework Core                           | 9.0.9          | Mapowanie obiektowo-relacyjne    |
| Backend — provider         | Npgsql.EntityFrameworkCore.PostgreSQL           | 9.0.4          | Driver PostgreSQL dla EF Core    |
| Backend — CQRS             | MediatR                                         | 13.0.0         | Obsługa komend i zapytań         |
| Backend — walidacja        | FluentValidation                                | 12.0.0         | Deklaratywna walidacja requestów |
| Backend — mapowanie        | AutoMapper                                      | 14.0.0         | Mapowanie DTO ↔ encja            |
| Backend — uwierzytelnianie | `Microsoft.AspNetCore.Authentication.JwtBearer` | 8.0.20         | Weryfikacja tokenów JWT          |
| Backend — hashowanie haseł | `Microsoft.AspNetCore.Identity`                 | 2.3.1          | `PasswordHasher<User>`           |
| Backend — real-time        | SignalR (wbudowane w ASP.NET Core)              | 8.x            | WebSocket / SSE hub              |
| Backend — dokumentacja API | Swashbuckle.AspNetCore (Swagger)                | 9.0.6          | OpenAPI + UI                     |
| Baza danych                | PostgreSQL                                      | 15+            | Relacyjna baza danych            |
| Storage plików             | SeaweedFS                                       | `latest`       | Rozproszony storage obiektowy    |
| Konteneryzacja             | Docker + Docker Compose                         | —              | Uruchamianie SeaweedFS           |
| Frontend — framework       | Angular                                         | 20.3.0         | SPA (standalone components)      |
| Frontend — język           | TypeScript                                      | 5.9.2 (strict) | Język produkcyjny                |
| Frontend — UI              | Angular Material                                | 20.2.14        | Biblioteka komponentów UI        |
| Frontend — UI mobile       | Ionic Angular                                   | 8.7.17         | Komponenty mobilne               |
| Frontend — ikony           | Ionicons                                        | 8.0.13         | Paleta ikon                      |
| Frontend — reaktywność     | RxJS + Signals (Angular)                        | 7.8 / wbud.    | Zarządzanie stanem               |
| Frontend — HTTP            | `@angular/common/http`                          | 20.3.0         | Klient HTTP z cookies            |
| Frontend — real-time       | `@microsoft/signalr`                            | 10.0.0         | Klient SignalR                   |
| Frontend — testy           | Jasmine + Karma                                 | 5.9 / 6.4      | Framework testów jednostkowych   |
| Frontend — mock API        | `json-server`                                   | 0.17.4         | Praca lokalna bez backendu       |

---

## 4. Uzasadnienie wyboru technologii

### 4.1 Backend — .NET 8 + ASP.NET Core

**.NET 8** jest wersją LTS (Long Term Support), co gwarantuje długie wsparcie bez ryzyka przymusowej migracji. Na tle alternatyw (Spring Boot, Node.js/Express, Django) platforma .NET oferuje:

- Statycznie typowany język (C#) minimalizujący błędy runtime,
- Doskonałą wydajność referencyjną (w benchmarkach TechEmpower Kestrel plasuje się w czołówce),
- Wbudowaną obsługę Dependency Injection, middleware, autoryzacji JWT i SignalR bez dodatkowych pakietów.

### 4.2 Clean Architecture + CQRS (MediatR)

Zastosowano podział na trzy projekty: `SpamPigeon.WebAPI` (prezentacja), `SpamPigeon.Application` (logika aplikacyjna), `SpamPigeon.Database` (modele i EF Core). Taki podział:

- Izoluje logikę biznesową od szczegółów infrastrukturalnych (kontrolerów, driverów DB),
- Ułatwia jednostkowe testowanie handlerów (brak zależności od ASP.NET),
- Wprowadza jednoznaczną konwencję — **każda akcja biznesowa to komenda lub zapytanie MediatR z własnym walidatorem i handlerem** — co znacznie ułatwia nawigację po kodzie przy skali ~44 operacji.

### 4.3 PostgreSQL + EF Core 9

PostgreSQL został wybrany ze względu na otwartoźródłowość, dojrzałość, wsparcie dla typów zaawansowanych (JSONB, arrays) oraz świetną integrację z EF Core przez `Npgsql`. EF Core pozwala programować model domenowy w C# i generować migracje bez ręcznego pisania DDL — co znacząco obniża barierę wdrażania zmian w schemacie.

### 4.4 SeaweedFS dla plików

Zamiast przechowywać załączniki jako `bytea` w bazie (co wcześniej obciążało PostgreSQL — patrz [sekcja 16](#16-problemy-napotkane-podczas-implementacji)), system korzysta z **SeaweedFS** — lekkiego, horyzontalnie skalowalnego storage'u plikowego. W bazie trzymana jest jedynie ścieżka (`FilePath`). Takie rozwiązanie:

- Odciąża bazę danych od dużych blobów,
- Umożliwia przyszłą migrację plików na rozproszone klastry bez zmian w aplikacji.

### 4.5 SignalR zamiast raw WebSocket

SignalR zapewnia automatyczny fallback (WebSocket → Server-Sent Events → long polling), automatyczne rekonekcje oraz silnie typowane metody hubowe. W porównaniu do ręcznej implementacji WebSocket daje wyższą niezawodność przy minimalnym narzucie kodu.

### 4.6 Frontend — Angular 20

Angular został wybrany jako framework enterprise-grade oferujący:

- **Signals** i `rxResource` (Angular 17+) — nowoczesne, deklaratywne zarządzanie stanem bez narzutu ekstra-bibliotek typu Redux,
- **Standalone components** — brak narzutu NgModules, prostszy tree-shaking,
- Silnie typowane template'y, walidację formularzy, routing i lazy loading w pakiecie.

Angular Material zapewnia gotowe, dostępne komponenty zgodne z Material 3, co przyspieszyło budowę interfejsu.

### 4.7 TypeScript w trybie strict

Włączony `"strict": true` i pochodne (`noImplicitOverride`, `noPropertyAccessFromIndexSignature` itd.) wymuszają wyższą jakość kodu i eliminują większość błędów typologicznych jeszcze na etapie kompilacji.

---

## 5. Architektura systemu

### 5.1 Diagram kontekstowy

```mermaid
flowchart LR
    User([Uzytkownik])
    Browser[Przegladarka]
    Front["Angular SPA - port 4200"]
    API["ASP.NET Core Web API - port 5154"]
    Hub["SignalR Hub /api/listing/notifications"]
    DB[(PostgreSQL SpamPigeonTestDb)]
    FS[(SeaweedFS porty 9333 8080 8888)]

    User --> Browser
    Browser -->|HTTP + Cookies| Front
    Front -->|REST| API
    Front -->|WebSocket| Hub
    API -->|EF Core| DB
    API -->|HTTP| FS
    Hub --> API
```

### 5.2 Clean Architecture — warstwy backendu

```mermaid
flowchart TB
    subgraph Presentation["SpamPigeon.WebAPI"]
        Ctrl[Controllers]
        Hub[AppHub]
        Mw[Middleware i Exception handler]
    end
    subgraph Application["SpamPigeon.Application"]
        Cmd[Commands i Queries]
        Val[Validators FluentValidation]
        Hnd[Handlers MediatR]
        Not[Notifications]
        Map[AutoMapper profiles]
        DTO[DTOs]
    end
    subgraph Data["SpamPigeon.Database"]
        Ctx[AppDbContext]
        Model[Encje domenowe]
        Mig[Migracje EF Core]
    end
    Presentation --> Application
    Application --> Data
```

### 5.3 Przepływ pojedynczego żądania HTTP

1. Klient wysyła żądanie (np. `POST /api/private-chats/messages`) wraz z ciasteczkiem zawierającym JWT.
2. Middleware `UseAuthentication` odczytuje token z ciasteczka (`JwtBearerEvents.OnMessageReceived`).
3. Kontroler (`PrivateChatsController`) wywołuje `_mediator.Send(command)`.
4. `ValidationBehavior<TRequest, TResponse>` — pipeline MediatR — uruchamia wszystkie zarejestrowane walidatory FluentValidation dla danej komendy. Jeśli walidacja nie przechodzi, rzucany jest `ValidationException`.
5. Globalne `UseExceptionHandler` przechwytuje wyjątek i zwraca klientowi HTTP 400 z listą błędów w formacie JSON (`{ Errors: [{ PropertyName, ErrorMessage, ErrorCode }] }`).
6. Jeśli walidacja przechodzi, handler wykonuje logikę biznesową, zapisuje zmiany w bazie (`AppDbContext.SaveChangesAsync`).
7. Handler publikuje `RequestResultNotification` do MediatR.
8. `RequestResultNotificationHandler` wysyła powiadomienie do zainteresowanych użytkowników przez `IHubContext<AppHub>`.
9. Kontroler zwraca odpowiedź HTTP (np. `200 OK` z identyfikatorem utworzonej encji).

---

## 6. Struktura projektu

### 6.1 Drzewo katalogów repozytorium

```
SpamPigeon/
├── Backend/
│   ├── SpamPigeon.sln
│   ├── SpamPigeon.WebAPI/
│   │   ├── Controllers/               # FriendshipsController, NestsController, PrivateChatsController, TokensController, UsersController
│   │   ├── Hubs/AppHub.cs             # SignalR hub
│   │   ├── Authentication/            # AuthenticatedUserContext
│   │   ├── NotificationHandlers/      # RequestResultNotificationHandler
│   │   ├── ValidationBehavior.cs      # Pipeline MediatR
│   │   ├── Program.cs                 # Bootstrap i DI
│   │   ├── appconfig.json             # ConnectionStrings + AuthorizationConfig
│   │   └── appsettings*.json
│   ├── SpamPigeon.Application/
│   │   ├── Authentication/            # IAuthenticatedUserContext
│   │   ├── Common/                    # AuthorizationConfig
│   │   ├── DTOs/                      # Friendships, Nests, PrivateChats, Users
│   │   ├── Extensions/                # ValidationExtensions
│   │   ├── Mapping/MappingProfile.cs
│   │   ├── Notifications/             # RequestResultNotification
│   │   └── Requests/                  # 44 komendy i zapytania MediatR
│   └── SpamPigeon.Database/
│       ├── AppDbContext.cs
│       ├── IAppDbContext.cs
│       ├── Enums/Gender.cs
│       ├── Models/                    # 12 encji domenowych
│       └── Migrations/                # 10 migracji EF Core
├── frontend/spam-pigeon/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── services/
│   │   │   │   │   ├── events/        # signal-based cross-component events
│   │   │   │   │   ├── notifications/ # handlery zdarzeń SignalR
│   │   │   │   │   └── utils/         # image-converter
│   │   │   │   └── auth-guard.ts
│   │   │   ├── features/
│   │   │   │   ├── auth/login, auth/register
│   │   │   │   └── home/              # nests, private-chats, side-bar, top-bar, user-bar, dialogs, settings-modal
│   │   │   ├── app.ts, app.routes.ts, app.config.ts
│   │   ├── enviroments/               # enviroment.ts + enviroment.mock.ts
│   │   ├── styles/                    # SCSS (variables, forms, globalne)
│   │   └── main.ts
│   ├── mock-api/                      # json-server + db.json
│   ├── angular.json, tsconfig*.json, package.json
├── docker-compose.yaml                # SeaweedFS
├── seaweedfs-data/                    # wolumen (ignorowany w git)
├── README.md
└── .gitignore
```

### 6.2 Solucja .NET

Plik [Backend/SpamPigeon.sln](Backend/SpamPigeon.sln) zawiera trzy projekty:

| Projekt                  | Typ SDK                 | Rola                                              |
| ------------------------ | ----------------------- | ------------------------------------------------- |
| `SpamPigeon.WebAPI`      | `Microsoft.NET.Sdk.Web` | Warstwa prezentacji — kontrolery, hub, middleware |
| `SpamPigeon.Application` | Class Library           | Logika aplikacyjna, MediatR, walidatory, DTO      |
| `SpamPigeon.Database`    | Class Library           | Model danych, DbContext, migracje                 |

---

## 7. Opis modułów i ich odpowiedzialności

### 7.1 Backend

| Moduł                       | Odpowiedzialność                                                                                                                                | Główne klasy / komendy                                                                                                                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Authentication / Tokens** | Logowanie (generacja JWT), wylogowanie, usunięcie ciasteczka                                                                                    | `CreateTokenCommand`, `DeleteTokenCommand`, `AuthenticatedUserContext`                                                                                                                            |
| **Users**                   | Rejestracja, aktualizacja profilu, usunięcie, pobranie pojedynczego użytkownika i listy                                                         | `CreateUserCommand`, `UpdateUserCommand`, `DeleteUserCommand`, `GetUserQuery`, `GetUsersQuery`                                                                                                    |
| **Friendships**             | Zaproszenia (wysyłanie, zatwierdzanie, usuwanie), lista znajomych, lista zaproszeń przychodzących i wychodzących                                | `CreateFriendshipInvitationCommand`, `ApproveFriendshipInvitationCommand`, `DeleteFriendshipInvitationCommand`, `DeleteFriendshipCommand`, `GetFriendshipsQuery`, `GetFriendshipInvitationsQuery` |
| **PrivateChats**            | Utworzenie czatu 1:1, wysyłanie / edycja / usuwanie wiadomości, odpowiedzi w wątku, załączniki                                                  | `Create/Delete PrivateChatCommand`, `Create/Update/Delete PrivateChatMessageCommand`, `GetPrivateChatsQuery`, `GetPrivateChatMessagesQuery`                                                       |
| **Nests**                   | Tworzenie społeczności (generacja JoinCode), edycja, usuwanie, dołączanie i usuwanie członków                                                   | `CreateNestCommand` (gen. `JoinCode = Guid…[..6]`), `UpdateNestCommand`, `DeleteNestCommand`, `AddNestUserCommand`, `DeleteNestUserCommand`                                                       |
| **Nest Text Channels**      | Kanały tekstowe — CRUD + wiadomości w kanale z załącznikami i odpowiedziami                                                                     | `CreateNestTextChannelCommand`, `Update/Delete`, `CreateNestTextChannelMessageCommand` i pozostałe                                                                                                |
| **Nest Voice Channels**     | Kanały głosowe — CRUD (API istnieje, warstwa transmisji audio poza zakresem obecnej wersji)                                                     | `CreateNestVoiceChannelCommand`, `Update/Delete`, `GetNestVoiceChannelsQuery`                                                                                                                     |
| **Notifications**           | Publikacja `RequestResultNotification` przez handlery; broadcast do konkretnych użytkowników przez `IHubContext<AppHub>`                        | `RequestResultNotification`, `RequestResultNotificationHandler`, `AppHub`                                                                                                                         |
| **Walidacja**               | `ValidationBehavior<TRequest, TResponse>` zarejestrowany jako `IPipelineBehavior`; uruchamia walidatory FluentValidation przed każdym handlerem | [ValidationBehavior.cs](Backend/SpamPigeon.WebAPI/ValidationBehavior.cs)                                                                                                                          |
| **Mapowanie**               | Centralne mapy AutoMappera (encja ↔ DTO, komenda → encja)                                                                                       | [MappingProfile.cs](Backend/SpamPigeon.Application/Mapping/MappingProfile.cs)                                                                                                                     |

### 7.2 Frontend

Frontend został zorganizowany według wzorca **Feature-Based** z wyraźnie wyodrębnioną warstwą serwisową (`core/services`). Wszystkie komponenty są typu **standalone** (brak `NgModule`), a detekcja zmian działa w trybie **zoneless** (`provideZonelessChangeDetection()` z [app.config.ts](frontend/spam-pigeon/src/app/app.config.ts)). Poniżej przedstawiono szczegółowy rozkład modułów; pogłębione omówienie wzorców (Signals, `rxResource`, lazy loading) oraz ścieżek komunikacji klient–serwer znajduje się w [sekcji 7.3](#73-frontend--szczegółowa-architektura-warstwowa).

#### 7.2.1 Bootstrap aplikacji i routing

| Plik                                                                                    | Odpowiedzialność                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [app.config.ts](frontend/spam-pigeon/src/app/app.config.ts)                             | Rejestruje providery globalne: `provideBrowserGlobalErrorListeners`, `provideZonelessChangeDetection`, `provideRouter(routes)`, `provideHttpClient()`, `provideIonicAngular({})`. Brak interceptorów HTTP — żądania korzystają z domyślnej konfiguracji, a uwierzytelnianie jest zrealizowane przez `withCredentials: true` w każdym wywołaniu. |
| [app.routes.ts](frontend/spam-pigeon/src/app/app.routes.ts)                             | Trzy trasy: `/` (redirect do `/login`), `/login`, `/register`, `/home`. Wszystkie ładowane **lazy** przez `loadComponent`. Trasa `/home` chroniona przez `AuthGuard`.                                                                                                                                                                           |
| [core/services/auth-guard.ts](frontend/spam-pigeon/src/app/core/services/auth-guard.ts) | Implementuje `CanActivate`; sprawdza obecność `userId` w `sessionStorage` poprzez `Auth.getUserId()`. W razie braku zwraca `UrlTree` z przekierowaniem do `/login`.                                                                                                                                                                             |
| [app.ts](frontend/spam-pigeon/src/app/app.ts)                                           | Root component. Rejestruje ikony Ionicons oraz wystawia `<router-outlet>`.                                                                                                                                                                                                                                                                      |

#### 7.2.2 Warstwa serwisów domenowych (`core/services/`)

Serwisy realizują wzorzec „serwis jako źródło prawdy": każdy z nich wystawia jeden lub więcej `rxResource` (reaktywny zasób HTTP) oraz zestaw metod modyfikujących, które po zakończeniu wołają `notifyDataChange()` na odpowiednim **event service**, co automatycznie powoduje ponowne pobranie danych.

| Serwis                 | Plik                                                                                                | Publiczny interfejs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Auth`                 | [auth.ts](frontend/spam-pigeon/src/app/core/services/auth.ts)                                       | `login(credentials) → Observable<LoginResponse>`, `register(credentials)`, `logout()`, `getUserId(): number \| null`. Po udanym logowaniu zapisuje `userId` w `sessionStorage` i uruchamia `SignalrService.startConnection()`.                                                                                                                                                                                                                                                                                     |
| `SignalrService`       | [signalr-service.ts](frontend/spam-pigeon/src/app/core/services/signalr-service.ts)                 | `startConnection()`, `stopConnection()`, `on<T>(method, callback)`. Buduje `HubConnection` z `withCredentials: true` i `withAutomaticReconnect()`.                                                                                                                                                                                                                                                                                                                                                                 |
| `Nests`                | [nests.ts](frontend/spam-pigeon/src/app/core/services/nests.ts)                                     | `nestsResource` (lista nestów użytkownika), `nestResource` (aktywny nest), `firstChatId` (computed — pierwszy kanał tekstowy aktywnego nesta), `addNest(name, ownerId, imageData)`, `joinToNest(joinCode)`, `modifyNest(payload)`, `deleteNest(nestId)`.                                                                                                                                                                                                                                                           |
| `Channels`             | [channels.ts](frontend/spam-pigeon/src/app/core/services/channels.ts)                               | `textChannelResource`, `addChannel(nestId, name, channelType)`, `modifyChannel(id, name)`, `deleteChannel(id)`.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `PrivateChatService`   | [private-chat-service.ts](frontend/spam-pigeon/src/app/core/services/private-chat-service.ts)       | `privateChatsResource`, `privateChatResource()`, `privateChatMessagesResource(userId)` (factory), `user1MessagesResource`, `user2MessagesResource`, `chatMode` (signal z unią `existing \| new`), `sendPrivateChatMessage`, `updatePrivateChatMessage`, `deletePrivateChatMessage`, `switchToPrivateChat(chatId, user2Id)`, `openOrCreateChatWith(user2Id)`, `createPrivateChat(user2Id, firstMessageContent)`. Zawiera `effect()` łączący wiadomości z dwóch zasobów (user1 + user2) i sortujący chronologicznie. |
| `NestTextChatService`  | `nest-text-chat-service.ts`                                                                         | `nestTextChatMessagesResource`, `nestTextChatResource(channelId)`, `sendNestTextChatMessage`, `updateNestTextChatMessage`, `deleteNestTextChatMessage`, `switchToTextChat(nestId, channelId)`.                                                                                                                                                                                                                                                                                                                     |
| `NestMembersService`   | `nest-members-service.ts`                                                                           | `deleteMember(nestId, userId)` → DELETE `/nests/users`.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `FriendshipsService`   | [friendships.ts](frontend/spam-pigeon/src/app/core/services/friendships.ts)                         | `friendshipsResource` (z wzbogaceniem o dane użytkowników przez `UserViewModelService.enrichList`), `deleteFriend(friendId)`.                                                                                                                                                                                                                                                                                                                                                                                      |
| `InvitationsService`   | [invitations.ts](frontend/spam-pigeon/src/app/core/services/invitations.ts)                         | `invitationsResource` (przychodzące), `invitationsOutgoingResource` (wychodzące), `addInvitation(senderId, receiverNick)`, `approveInvitation(senderId)`, `rejectInvitation(senderId)`, `cancelInvitation(receiverId)`.                                                                                                                                                                                                                                                                                            |
| `UserService`          | [user.ts](frontend/spam-pigeon/src/app/core/services/user.ts)                                       | `currentUserResource`, `userDataResource(id)`, `getUserData(userId)`, `modifyUser(payload: ModifyUserPayload)`.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `UserViewModelService` | [user-view-model-service.ts](frontend/spam-pigeon/src/app/core/services/user-view-model-service.ts) | `getUser(id): Observable<UserViewModel>`, `enrichList<T>(items, getUserId)`. Centralny punkt cache'owania danych użytkowników wykorzystywany przez listy (znajomi, wiadomości, członkowie nestów).                                                                                                                                                                                                                                                                                                                 |
| `Settings`             | [settings.ts](frontend/spam-pigeon/src/app/core/services/settings.ts)                               | `settingsData` (signal), `userSettingsResource(id)`, `getUserSettings(id)`, `updateUserSettings(newSettings)`.                                                                                                                                                                                                                                                                                                                                                                                                     |
| `NotificationService`  | [notification-service.ts](frontend/spam-pigeon/src/app/core/services/notification-service.ts)       | `show(payload)`, `playSound()`, `unlockAudio()`, `dismiss()`. Otwiera `MatSnackBar` z komponentem `NotificationUserViewModel` (tytuł, treść, avatar, akcje).                                                                                                                                                                                                                                                                                                                                                       |
| `HomeScreen`           | [home-screen.ts](frontend/spam-pigeon/src/app/core/services/home-screen.ts)                         | `activeScreen: signal<"overview" \| "nest">`, `navigateToNest(id)`.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `HomeOverview`         | [home-overview.ts](frontend/spam-pigeon/src/app/core/services/home-overview.ts)                     | `activeOverviewScreen: signal<"friends" \| "private-chat">`.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `NestOverview`         | [nest-overview.ts](frontend/spam-pigeon/src/app/core/services/nest-overview.ts)                     | `activeOverviewScreen: signal<string>` — aktywny kanał/widok w obrębie nesta.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `TopBarContent`        | [top-bar-content.ts](frontend/spam-pigeon/src/app/core/services/top-bar-content.ts)                 | `topBarMessage`, `topBarImage` (readonly signals) + settery z domyślnymi wartościami.                                                                                                                                                                                                                                                                                                                                                                                                                              |

#### 7.2.3 Event services — sygnały sterujące odświeżaniem

| Serwis                      | Zawartość (private signals)                                                                                     | Publiczne API                                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `NestsEventsService`        | `_version: signal<number>`, `_selectedNest: signal<number \| null>`, `_selectedChannel: signal<number \| null>` | `version()`, `notifyDataChange()`, `selectedNest()`, `changeSelectedNest(id)`, `selectedChannel()`, `changeSelectedChannel(id)` |
| `FriendshipEventsService`   | `_version`, `_selectedFriend`                                                                                   | `notifyDataChange()`, `changeSelectedFriend(id)`                                                                                |
| `PrivateChatMessageEvents`  | `_refreshTrigger`, `_selectedChat`, `_messages: signal<PrivateChatMessage[]>`                                   | `notifyChanged()`, `changeSelectedChat(id)`, `setMessages()`, `addMessage()`, `updateMessage()`, `deleteMessage()`              |
| `NestTextChatMessageEvents` | `_refreshSignal`, `_messages`                                                                                   | Identyczny zestaw metod jak powyżej, dla kanałów tekstowych nestów                                                              |

Kluczowy wzorzec: `rxResource` w serwisach domenowych jest parametryzowany polem `v: eventsService.version()`. Gdy notyfikacja SignalR lub operacja użytkownika wywoła `notifyDataChange()`, wartość signala wersji zmienia się → `rxResource` automatycznie wykonuje refetch.

#### 7.2.4 Notification services — most między SignalR a sygnałami

Każdy serwis w `core/services/notifications/` subskrybuje dedykowaną grupę zdarzeń hubowych (przez `SignalrService.on`) i mapuje je na zmiany stanu (event services) oraz powiadomienia `MatSnackBar`.

| Serwis                            | Plik                                                   | Obsługiwane zdarzenia SignalR                                                                                                                              | Działanie                                                                                                                                                           |
| --------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FriendshipNotificationService`   | `notifications/friendship-notification-service.ts`     | `FriendshipInvitationCreated`, `FriendshipInvitationApproved`, `FriendshipInvitationDeleted`, `FriendshipDeleted`                                          | Wywołuje `notifyDataChange()` na `FriendshipEventsService`, wyświetla snackbar przy nowym zaproszeniu.                                                              |
| `PrivateChatNotificationService`  | `notifications/private-chat-notification-service.ts`   | `PrivateChatCreated`, `PrivateChatMessageCreated`, `PrivateChatMessageUpdated`, `PrivateChatMessageDeleted`                                                | Dla aktywnego czatu — aktualizuje sygnał `_messages` (add/update/delete). Dla nieaktywnego — wyświetla snackbar z akcją „Przejdź do czatu".                         |
| `NestTextChatNotificationService` | `notifications/nest-text-chat-notification-service.ts` | `NestTextChannelCreated`, `NestTextChannelUpdated`, `NestTextChannelDeleted`, `NestUserMessageCreated`, `NestUserMessageUpdated`, `NestUserMessageDeleted` | Zmiany listy kanałów → `nestResource.reload()`. Wiadomości → analogicznie do PrivateChat, dodatkowo pobiera kontekst (nazwa kanału + dane autora) przez `forkJoin`. |

#### 7.2.5 Feature: `auth`

| Komponent                                                                                   | Formularz                                                                                                 | Walidacja                                                                                                                                        |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Login` ([login.ts](frontend/spam-pigeon/src/app/features/auth/login/login.ts))             | Reactive form: `login`, `password`                                                                        | `Validators.required`. Po sukcesie — `router.navigateByUrl('/home')`. Błędy prezentowane przez `errorMessage: signal<string \| null>`.           |
| `Register` ([register.ts](frontend/spam-pigeon/src/app/features/auth/register/register.ts)) | Reactive form: `nick`, `displayedName`, `email`, `password`, `confirmedPassword`, `gender`, `dateOfBirth` | `Validators.required` + ręczne porównanie `password === confirmedPassword`. Przed wysłaniem: konwersja `gender` → `Number`, `dateOfBirth` → ISO. |

#### 7.2.6 Feature: `home` — komponenty szkieletowe

| Komponent          | Plik                                | Rola                                                                                                                                                                                                                                              |
| ------------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Home`             | `features/home/home.ts`             | Root po zalogowaniu. Wstrzykuje `PrivateChatNotificationService`, `NestTextChatNotificationService`, `FriendshipNotificationService` — samo wstrzyknięcie wystarczy, by aktywować subskrypcje SignalR. Otwiera `SettingsModal` przez `MatDialog`. |
| `SideBar`          | `features/home/side-bar/`           | Lista nestów + przycisk „Overview". Metody `switchToOverviewScreen`, `switchToNestScreen`, `openAddNestDialog`, `selectNest`.                                                                                                                     |
| `TopBar`           | `features/home/top-bar/`            | Tytuł/avatar bieżącego widoku, przyciski „Dodaj znajomego" i ikona skrzynki z zaproszeniami. `openAddFriendDialog`, `toggleInboxOverlay`.                                                                                                         |
| `UserBar`          | `features/home/user-bar/`           | Prawa kolumna — dane aktualnego użytkownika, `@Output openSettings`.                                                                                                                                                                              |
| `HomeScreenOutlet` | `features/home/home-screen-outlet/` | Warunkowy renderer — w zależności od `HomeScreen.activeScreen()` pokazuje `HomeOverviewOutlet` lub `NestOutlet`.                                                                                                                                  |
| `SettingsModal`    | `features/home/settings-modal/`     | Dialog edycji profilu: formularz z `displayedName`, `email`, `bio`, `gender`, `dateOfBirth`, upload avatara (Base64 przez `URL.createObjectURL`). Akcja `onLogout` → DELETE `/tokens` → nawigacja do `/login`.                                    |

#### 7.2.7 Feature: `home/nests` — warstwa nestów

| Komponent            | Rola                                                                                                                                                                                                                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NestOutlet`         | Kompozycja: `NestSideBar` + `NestOverviewOutlet`.                                                                                                                                                                                                                                                    |
| `NestSideBar`        | Lista kanałów tekstowych i głosowych, przycisk „Zaproś" (z `joinCode`), ustawienia nesta (tylko dla właściciela — sprawdzane przez porównanie `auth.getUserId() === ownerId`), dodawanie kanału.                                                                                                     |
| `NestOverviewOutlet` | Warunkowy renderer kanału aktywnego (obecnie głównie `NestTextChat`).                                                                                                                                                                                                                                |
| `NestTextChat`       | Główny widok kanału tekstowego. Wiele sygnałów two-way: `replyingToMessageId`, `editingMessageId`, `membersListStatus`. `computed`: `messages` (sortowane), `nestMembers`, `nestMembersMap: Map<number, ChatUser>`, `replyingToUser`, `textChannelName`. Delegacja wysyłki do `NestTextChatService`. |

#### 7.2.8 Feature: `home/private-chats` — warstwa czatów prywatnych

| Komponent            | Rola                                                                                                                                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HomeOverviewOutlet` | Warunkowy renderer: `FriendsView` albo `PrivateChat`.                                                                                                                                                                         |
| `PrivateChat`        | Widok czatu 1:1. `computed`: `messages`, `chatUsersMap`, `chatter` (drugi uczestnik), `replyingToUser`. Obsługuje `ChatMode: 'existing' \| 'new'` — jeśli `new`, pierwsza wiadomość powoduje wywołanie `createPrivateChat()`. |
| `MessageBar`         | Pasek listy czatów w overview.                                                                                                                                                                                                |
| `SearchBar`          | Wyszukiwanie wśród znajomych i czatów.                                                                                                                                                                                        |

#### 7.2.9 Feature: `home/shared` — komponenty współdzielone między typami czatów

| Komponent                                                 | Rola                                                                                                                                                                                                        |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MessageSendBar`                                          | Input nadawania wiadomości. Input `replyingToUser` (required), `model` `replyingToMessageId`, `@Output sendMessageOutput`. `effect()` ustawia focus przy zmianie `replyingToMessageId`.                     |
| `MessageChatHistory`                                      | Lista wiadomości. Logika: `scrollToBottom`, `scrollToMessage(id)` (z highlightem), `shouldSeparate` (nagłówek nowego dnia), `shouldRepeat` (ten sam autor w ciągu 5 min), `getReplyingToMessage(m)`.        |
| `SingleMessage`                                           | Pojedyncza wiadomość. `computed`: `isReplying`, `isHighlighted`. Wystawia akcje edycji, usunięcia (otwiera `MessageDeletionConfirmationDialog`), odpowiedzi, skoku do wiadomości, do której jest odpowiedź. |
| `ChatTopBar`                                              | Generyczny top-bar czatu (avatar + nazwa + konfigurowalna lista `actions`).                                                                                                                                 |
| `ChatterInfo`, `NestMembersInfo`                          | Boczne panele informacyjne.                                                                                                                                                                                 |
| `InitialMessagePrivateChat`, `InitialMessageNestTextChat` | Empty states przy otwarciu pustego czatu.                                                                                                                                                                   |

#### 7.2.10 Feature: `home/dialogs` — dialogi Material

| Dialog                              | Rola                                                                                                      |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `AddNestDialog`                     | Reactive form z `joinCode` — dołączanie do istniejącego nesta; zawiera link do `CreateNestDialog`.        |
| `CreateNestDialog`                  | Template-driven (`[(ngModel)]` na `nestName`), upload loga → konwersja do Base64.                         |
| `AddChannelDialog`                  | `channelName`, `channelType = 'text'` (obecnie); template-driven.                                         |
| `AddFriendDialog`                   | Reactive form z `receiverNick` — wysłanie zaproszenia.                                                    |
| `InviteNestDialog`                  | Prezentacja `joinCode` przekazanego przez `MAT_DIALOG_DATA`.                                              |
| `SettingsNestDialog`                | Edycja nesta (nazwa, logo), zarządzanie członkami (pod-komponent `MemberItemComponent`), usunięcie nesta. |
| `SettingsChannelDialog`             | Edycja i usuwanie kanału tekstowego.                                                                      |
| `SearchDialog`                      | Uniwersalny dialog wyszukiwania.                                                                          |
| `MessageDeletionConfirmationDialog` | Potwierdzenie usunięcia wiadomości.                                                                       |

#### 7.2.11 Feature: `home/overlays` i `home/views`

| Komponent      | Rola                                                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InboxOverlay` | Panel skrzynki zaproszeń; dwie zakładki (przychodzące/wychodzące). Akcje: `acceptInvitation`, `rejectInvitationFrom`, `cancelInvitationTo`. Korzysta z `invitationsResource` i `invitationsOutgoingResource`. |
| `FriendsView`  | Widok listy znajomych (oparty o `friendshipsResource`). Pod-komponent `FriendshipItemComponent` — pojedynczy wiersz z akcjami „Rozpocznij czat" i „Usuń".                                                     |

#### 7.2.12 Utils, pipes i współdzielone notyfikacje

| Plik                                                                                                          | Rola                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [core/services/utils/image-converter.ts](frontend/spam-pigeon/src/app/core/services/utils/image-converter.ts) | `fileToBase64(file): Promise<string>`, `base64ToFile(base64, filename): File`.                                                                 |
| `shared/pipes/base64-image-pipe.ts`                                                                           | Pipe `base64Image` — zamienia ciąg Base64 na `data:image/png;base64,...` lub zwraca fallback `/assets/icons/logo.svg`. Wykrywa już-gotowy URL. |
| `shared/notifications/notification-user-view-model/`                                                          | Komponent renderowany wewnątrz `MatSnackBar` przez `NotificationService.show()`.                                                               |

### 7.3 Frontend — szczegółowa architektura warstwowa

Rozdział ten pogłębia wzorce, które spinają poszczególne moduły z sekcji 7.2 w spójną, reaktywną aplikację. Wszystkie opisane poniżej mechanizmy wynikają bezpośrednio z kodu źródłowego — nie zawierają hipotez ani „idealnego" projektu.

#### 7.3.1 Model reaktywny: Signals jako źródło stanu

Aplikacja korzysta z natywnego API **Angular Signals** (klasy `signal`, `computed`, `effect`). Standardowy wzorzec w serwisach domenowych wygląda następująco: prywatne signals przechowują stan, a publiczne metody akceptują jedyną drogę modyfikacji. Przykładowo [private-chat-message-events.ts](frontend/spam-pigeon/src/app/core/services/events/private-chat-message-events.ts):

- `_refreshTrigger: WritableSignal<number>` — licznik wersji odświeżany przez `notifyChanged()`.
- `_selectedChat: WritableSignal<number | null>` — identyfikator aktywnego czatu.
- `_messages: WritableSignal<PrivateChatMessage[]>` — lokalny bufor wiadomości.
- Publiczne API: `notifyChanged()`, `changeSelectedChat(id)`, `setMessages()`, `addMessage()`, `updateMessage()`, `deleteMessage()` — pełna hermetyzacja.

Dzięki `computed` komponenty potrafią wyliczać pochodne widoki bez boilerplate:

```typescript
messages = computed(() =>
  [
    ...(this.chatService.user1MessagesResource.value() ?? []),
    ...(this.chatService.user2MessagesResource.value() ?? []),
  ].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
);
```

#### 7.3.2 Wzorzec `rxResource` — deklaratywne HTTP

Każdy resource w serwisach domenowych (np. `nestsResource`, `friendshipsResource`, `privateChatMessagesResource`) jest tworzony przez `rxResource` z parametrem `params` zależnym od innych signali. Kluczowe właściwości wzorca:

1. **Parametryzacja sygnałem** — np. `{ v: nestsEvents.version(), userId: auth.getUserId() }`. Zmiana dowolnego sygnału w `params` powoduje automatyczny refetch.
2. **Loader** — zwraca `Observable<T>` z `HttpClient` (z `withCredentials: true`).
3. **Stan pochodny** — komponent czyta `.value()`, `.isLoading()`, `.error()` bezpośrednio w szablonie.
4. **Ręczny reload** — możliwy przez `resource.reload()` (używane w `NestTextChatNotificationService` przy zdarzeniu `NestTextChannelCreated`).

#### 7.3.3 Propagacja zmian: Event Service + `notifyDataChange`

Zmiany danych wywołane lokalnie (POST/PUT/DELETE) lub zdalnie (SignalR) zbiegają się w jednym punkcie — odpowiednim event service. Scenariusz dla operacji lokalnej:

1. Komponent wywołuje metodę serwisu domenowego, np. `nests.addNest(...)`.
2. Serwis wysyła żądanie HTTP i po odpowiedzi wywołuje `nestsEvents.notifyDataChange()`.
3. `_version` inkrementuje się → `rxResource` parametryzowany `version()` wykonuje refetch.
4. Komponenty czytające `nestsResource.value()` aktualizują widok automatycznie.

Dla operacji zdalnych (SignalR) zamiast komponentu źródłem jest notification service (patrz 7.2.4). Dzięki temu nie ma znaczenia, czy zmianę zainicjował ten użytkownik, czy inny — ścieżka aktualizacji UI jest identyczna.

#### 7.3.4 `effect()` jako most sygnałów z side-effectami

W miejscach, w których potrzebna jest reakcja imperatywna (np. manipulacja DOM-em, `element.focus()`, scroll), używany jest `effect()`. Przykłady z kodu:

- [private-chat-service.ts](frontend/spam-pigeon/src/app/core/services/private-chat-service.ts) — `effect()` łączy wyniki `user1MessagesResource` i `user2MessagesResource` i ustawia połączoną listę przez `messageEvents.setMessages()`.
- `MessageSendBar` — `effect()` obserwuje `replyingToMessageId` i przy zmianie wywołuje `inputRef.nativeElement.focus()`.
- `MessageChatHistory` — `effect()` po nowej wiadomości uruchamia `scrollToBottom()` z opóźnieniem `requestAnimationFrame`.

#### 7.3.5 Standalone components i `inject()`

Wszystkie komponenty są **standalone** — nie istnieją pliki `*.module.ts`. Zależności deklarowane są w polu `imports` dekoratora `@Component`. DI realizowane jest przez funkcję `inject()`, nie przez konstruktory:

```typescript
export class NestTextChat {
  private chatService = inject(NestTextChatService);
  private messageEvents = inject(NestTextChatMessageEvents);
  private auth = inject(Auth);
}
```

Konsekwencja: brak potrzeby przekazywania zależności do `super()`, łatwiejsze dziedziczenie oraz niezależność od miejsca w hierarchii (inject może być wywołany tylko w kontekście injection context, co pasuje do inicjalizatorów pól klasy).

#### 7.3.6 Detekcja zmian bez Zone.js

Konfiguracja `provideZonelessChangeDetection()` ([app.config.ts](frontend/spam-pigeon/src/app/app.config.ts)) wyłącza Zone.js. Change detection uruchamia się wyłącznie w reakcji na:

- zmiany w `WritableSignal` (poprzez `.set()` lub `.update()`),
- zmiany w `rxResource`,
- zdarzenia template (`click`, `input`, itp.) — obsługiwane przez wbudowane w Angular event binding.

Praktyczny skutek: kod wywoływany w callbackach SignalR **musi** zapisywać do signala (a nie do zwykłego pola klasy), inaczej widok się nie odświeży. Wszystkie notification services tego przestrzegają.

#### 7.3.7 Lazy loading i routing

[app.routes.ts](frontend/spam-pigeon/src/app/app.routes.ts) używa `loadComponent` dla wszystkich tras:

```typescript
{
  path: 'home',
  loadComponent: () => import('./features/home/home').then(m => m.Home),
  canActivate: [AuthGuard]
}
```

Chunk odpowiedzialny za dany widok pobiera się dopiero w momencie nawigacji → mniejszy initial bundle dla użytkowników niezalogowanych (ekran login/register bez obciążania kodem funkcji home).

#### 7.3.8 Uwierzytelnianie w warstwie klienta

1. **Logowanie** — `Auth.login()` wysyła `POST /api/tokens` z `withCredentials: true`. Serwer ustawia HTTP-only cookie; klient nie ma dostępu do tokenu przez `document.cookie` (ochrona przed XSS).
2. **Zapis identyfikatora** — odpowiedź zawiera `userId`, który trafia do `sessionStorage` (`sessionStorage.setItem('userId', ...)`). Jest to wyłącznie mechanizm UI (routing, `@for` po aktualnym użytkowniku) — serwer wciąż identyfikuje użytkownika po cookie.
3. **Start SignalR** — po udanym logowaniu `Auth.login` wywołuje `signalrService.startConnection()`. `HubConnection` również używa `withCredentials: true`, dzięki czemu cookie JWT jest wysyłane w handshake WebSocket.
4. **Guard trasy** — `AuthGuard` sprawdza obecność `userId` w `sessionStorage`. Brak = redirect do `/login`.
5. **Wylogowanie** — `SettingsModal.onLogout` wysyła `DELETE /api/tokens` (unieważnia cookie) i nawigacja do `/login`. SignalR zatrzymany przez `signalrService.stopConnection()`.

#### 7.3.9 Ścieżka komunikacji klient – serwer

Sekwencja typowego żądania mutującego (np. wysłanie wiadomości):

1. Komponent wywołuje metodę serwisu (`sendPrivateChatMessage(...)`).
2. Serwis buduje DTO i wysyła `HttpClient.post(...)` z `withCredentials`.
3. Backend walidator (`CreatePrivateChatMessageCommandValidator`) + handler wykonują operację na DB.
4. Handler publikuje `RequestResultNotification` przez MediatR.
5. `RequestResultNotificationHandler` wywołuje `IHubContext<AppHub>.Clients.Users(userIds).SendAsync(eventName, payload)`.
6. Każdy klient z otwartym `HubConnection` otrzymuje zdarzenie w `signalrService.on(...)`.
7. Notification service (np. `PrivateChatNotificationService`) modyfikuje signal (`messageEvents.addMessage(...)`).
8. Komponenty konsumujące `messageEvents.messages()` przerysowują się (change detection zoneless).

Dzięki temu mechanizmowi HTTP response jest traktowany wyłącznie jako potwierdzenie — faktyczna aktualizacja UI następuje przez kanał SignalR, co gwarantuje spójność między wszystkimi oknami tego samego użytkownika i innymi odbiorcami wiadomości.

#### 7.3.10 Środowisko mockowe

W [package.json](frontend/spam-pigeon/package.json) zdefiniowany jest skrypt `start:dev:mock`, który równolegle uruchamia `ng serve` (konfiguracja `development-mock`) i `json-server --watch mock-api/db.json --port 3001`. Angular dzięki `fileReplacements` w `angular.json` podmienia `enviroment.ts` na wariant wskazujący na `http://localhost:3001`. Pozwala to rozwijać frontend bez działającego backendu.

---

## 8. Struktura bazy danych

### 8.1 Diagram ERD

```mermaid
erDiagram
    User ||--o{ Friendship : "UserId / FriendId"
    User ||--o{ FriendshipInvitation : "SenderId / ReceiverId"
    User ||--o{ PrivateChat : "User1Id / User2Id"
    User ||--o{ PrivateChatMessage : "AuthorId"
    PrivateChat ||--o{ PrivateChatMessage : "PrivateChatId"
    PrivateChatMessage ||--o{ PrivateChatMessageFile : "MessageId"
    PrivateChatMessage ||--o{ PrivateChatMessage : "ReplyToMessageId"
    User ||--o{ Nest : "OwnerId"
    Nest ||--o{ NestUser : "NestId"
    User ||--o{ NestUser : "UserId"
    Nest ||--o{ NestTextChannel : "NestId"
    Nest ||--o{ NestVoiceChannel : "NestId"
    NestTextChannel ||--o{ NestTextChannelMessage : "ChannelId"
    User ||--o{ NestTextChannelMessage : "AuthorId"
    NestTextChannelMessage ||--o{ NestTextChannelMessageFile : "MessageId"
    NestTextChannelMessage ||--o{ NestTextChannelMessage : "ReplyToMessageId"

    User {
        long Id PK
        string Nick UK
        string DisplayedName
        string Email
        string PasswordHash
        string Bio
        int Gender
        DateTime DateOfBirth
        string LogoPath
        bool IsAdmin
    }
    Friendship {
        long UserId PK
        long FriendId PK
        DateTime CreatedAt
    }
    FriendshipInvitation {
        long SenderId PK
        long ReceiverId PK
        DateTime CreatedAt
    }
    PrivateChat {
        long Id PK
        long User1Id FK
        long User2Id FK
        DateTime CreatedAt
    }
    PrivateChatMessage {
        long Id PK
        long PrivateChatId FK
        long AuthorId FK
        string Content
        DateTime CreatedAt
        DateTime EditedAt
        long ReplyToMessageId FK
    }
    PrivateChatMessageFile {
        long Id PK
        long MessageId FK
        string FilePath
        DateTime CreatedAt
    }
    Nest {
        long Id PK
        string Name
        long OwnerId FK
        string LogoPath
        string JoinCode
        DateTime CreatedAt
    }
    NestUser {
        long NestId PK
        long UserId PK
        DateTime JoinedAt
    }
    NestTextChannel {
        long Id PK
        long NestId FK
        string Name
    }
    NestVoiceChannel {
        long Id PK
        long NestId FK
        string Name
    }
    NestTextChannelMessage {
        long Id PK
        long ChannelId FK
        long AuthorId FK
        string Content
        DateTime CreatedAt
        DateTime EditedAt
        long ReplyToMessageId FK
    }
    NestTextChannelMessageFile {
        long Id PK
        long MessageId FK
        string FilePath
        DateTime CreatedAt
    }
```

### 8.2 Zasady konfiguracji w `AppDbContext`

Wszystkie relacje są konfigurowane Fluent API w pliku [AppDbContext.cs](Backend/SpamPigeon.Database/AppDbContext.cs):

- **Klucze główne złożone**: `Friendship`, `FriendshipInvitation`, `NestUser`.
- **`OnDelete(Cascade)`** dla większości relacji — usunięcie użytkownika kaskaduje wszystkie jego dane.
- **`OnDelete(SetNull)`** wyłącznie dla `ReplyToMessageId` w tabelach wiadomości — gdy oryginalna wiadomość zostaje usunięta, odpowiedź zostaje w bazie, tylko traci referencję do oryginału.
- **Autogeneracja `Id`** ustawiona globalnie w pętli po wszystkich typach encji (`ValueGenerated = OnAdd`).

### 8.3 Migracje EF Core

| Nr  | Nazwa                                                     | Zakres zmian                                                                |
| --- | --------------------------------------------------------- | --------------------------------------------------------------------------- |
| 1   | `20251011175233_Init`                                     | Inicjalizacja schematu                                                      |
| 2   | `20251011223312_AddUsers`                                 | Dodanie tabeli `Users`                                                      |
| 3   | `20251012003618_AddIsAdminProperty`                       | Flaga administratora na użytkowniku                                         |
| 4   | `20251129224615_AddFriendship_PrivateChat_Message`        | Znajomi + czaty prywatne + wiadomości                                       |
| 5   | `20260102214336_AddNestAndRelatedEntities`                | Nesty + kanały + NestUser                                                   |
| 6   | `20260126221628_RemoveTestsTable`                         | Usunięcie tabeli pomocniczej                                                |
| 7   | `20260326212751_ReplaceFileDataByFilePath`                | **Zmiana przechowywania plików** — z `bytea` w DB na `FilePath` → SeaweedFS |
| 8   | `20260326231239_RemoveEditedAtFromPrivateChatMessageFile` | Uproszczenie modelu pliku                                                   |
| 9   | `20260327000818_AddNestTextChannelMessageFile`            | Załączniki w kanałach tekstowych Nestów                                     |
| 10  | `20260419180432_AddNestVoiceChannel`                      | Dodanie kanałów głosowych w Nestach                                         |

---

## 9. Diagramy UML

### 9.1 Diagram sekwencji — wysłanie wiadomości prywatnej

```mermaid
sequenceDiagram
    autonumber
    participant C as Klient Angular
    participant API as PrivateChatsController
    participant VB as ValidationBehavior
    participant V as Validator
    participant H as CreateMessageHandler
    participant DB as AppDbContext
    participant NH as NotificationHandler
    participant Hub as AppHub
    participant R as Odbiorca

    C->>API: POST messages + cookie JWT
    API->>VB: mediator.Send command
    VB->>V: Validate
    V-->>VB: OK
    VB->>H: Handle command
    H->>DB: Insert PrivateChatMessage
    DB-->>H: messageId
    H->>NH: Publish RequestResultNotification
    NH->>Hub: Clients.Users SendAsync
    Hub-->>C: event PrivateChatMessageCreated
    Hub-->>R: event PrivateChatMessageCreated
    H-->>API: messageId
    API-->>C: 200 OK
```

### 9.2 Diagram sekwencji — logowanie i nawiązanie SignalR

```mermaid
sequenceDiagram
    autonumber
    participant C as Angular auth.ts
    participant API as TokensController
    participant H as CreateTokenHandler
    participant Hub as AppHub

    C->>API: POST tokens - login i haslo
    API->>H: mediator.Send CreateTokenCommand
    H->>H: Weryfikacja hasla PasswordHasher
    H-->>API: Set-Cookie HTTP-only JWT
    API-->>C: 200 OK + cookie
    C->>Hub: connect withCredentials
    Hub->>Hub: OnMessageReceived czyta cookie
    Hub-->>C: connection established
```

### 9.3 Diagram komponentów

```mermaid
flowchart LR
    subgraph Frontend["Frontend - Angular 20"]
        F_Auth[features auth]
        F_Home[features home]
        F_Services[core services]
        F_Events[core services events]
        F_Notif[core services notifications]
    end
    subgraph Backend["Backend - .NET 8"]
        B_Ctrl[Controllers]
        B_Hub[AppHub]
        B_App[Application Requests]
        B_DB[Database AppDbContext]
    end
    DB[(PostgreSQL)]
    SFS[(SeaweedFS)]

    F_Auth --> F_Services
    F_Home --> F_Services
    F_Services --> F_Events
    F_Services --> F_Notif
    F_Notif -->|SignalR| B_Hub
    F_Services -->|REST| B_Ctrl
    B_Ctrl --> B_App
    B_App --> B_DB
    B_DB --> DB
    B_App -->|HTTP| SFS
    B_App --> B_Hub
```

### 9.4 Diagram klas — kluczowe encje domenowe

```mermaid
classDiagram
    class User {
        +long Id
        +string Nick
        +string DisplayedName
        +string Email
        +string PasswordHash
        +Gender Gender
        +DateTime DateOfBirth
        +bool IsAdmin
    }

    class Friendship {
        +long UserId
        +long FriendId
        +DateTime CreatedAt
    }

    class FriendshipInvitation {
        +long SenderId
        +long ReceiverId
        +DateTime CreatedAt
    }

    class Nest {
        +long Id
        +string Name
        +long OwnerId
        +string JoinCode
        +DateTime CreatedAt
        +Members
        +TextChannels
        +VoiceChannels
    }

    class NestUser {
        +long NestId
        +long UserId
        +DateTime JoinedAt
    }

    class NestTextChannel {
        +long Id
        +long NestId
        +string Name
        +Messages
    }

    class NestTextChannelMessage {
        +long Id
        +long ChannelId
        +long AuthorId
        +string Content
        +DateTime CreatedAt
        +DateTime EditedAt
        +long ReplyToMessageId
        +Files
    }

    class NestTextChannelMessageFile {
        +long Id
        +long MessageId
        +string FilePath
        +DateTime CreatedAt
    }

    class NestVoiceChannel {
        +long Id
        +long NestId
        +string Name
    }

    class PrivateChat {
        +long Id
        +long User1Id
        +long User2Id
        +DateTime CreatedAt
        +Messages
    }

    class PrivateChatMessage {
        +long Id
        +long PrivateChatId
        +long AuthorId
        +string Content
        +DateTime CreatedAt
        +DateTime EditedAt
        +long ReplyToMessageId
        +Files
    }

    class PrivateChatMessageFile {
        +long Id
        +long MessageId
        +string FilePath
        +DateTime CreatedAt
    }

    %% RELACJE

    User "1" --> "*" Friendship : UserId
    User "1" --> "*" Friendship : FriendId

    User "1" --> "*" FriendshipInvitation : Sender
    User "1" --> "*" FriendshipInvitation : Receiver

    User "1" --> "*" Nest : Owns
    Nest "1" --> "*" NestUser
    User "1" --> "*" NestUser

    Nest "1" --> "*" NestTextChannel
    Nest "1" --> "*" NestVoiceChannel

    NestTextChannel "1" --> "*" NestTextChannelMessage
    NestTextChannelMessage "1" --> "*" NestTextChannelMessageFile

    User "1" --> "*" PrivateChat : Participates
    PrivateChat "1" --> "*" PrivateChatMessage
    PrivateChatMessage "1" --> "*" PrivateChatMessageFile
```

---

## 10. Wymagania funkcjonalne

| Moduł          | Wymaganie                                                                                                    | Priorytet |
| -------------- | ------------------------------------------------------------------------------------------------------------ | --------- |
| Users          | System umożliwia rejestrację użytkownika z unikalnym nickiem                                                 | Krytyczny |
| Users          | System pozwala edytować profil (avatar, bio, displayed name, data urodzenia, płeć)                           | Wysoki    |
| Users          | System umożliwia usunięcie konta                                                                             | Średni    |
| Tokens         | System wydaje token JWT przy poprawnym logowaniu i przechowuje go w cookie HTTP-only                         | Krytyczny |
| Tokens         | System umożliwia wylogowanie (usunięcie cookie)                                                              | Krytyczny |
| Friendships    | Użytkownik może wysłać zaproszenie do znajomych innemu użytkownikowi po nicku                                | Krytyczny |
| Friendships    | Odbiorca może zaakceptować lub odrzucić zaproszenie                                                          | Krytyczny |
| Friendships    | Użytkownik może pobrać listę znajomych i listę zaproszeń                                                     | Wysoki    |
| Friendships    | Użytkownik może usunąć znajomego                                                                             | Średni    |
| PrivateChats   | Użytkownik może rozpocząć czat prywatny ze znajomym                                                          | Krytyczny |
| PrivateChats   | Użytkownik może wysyłać wiadomości tekstowe                                                                  | Krytyczny |
| PrivateChats   | Użytkownik może edytować i usuwać własne wiadomości                                                          | Wysoki    |
| PrivateChats   | Użytkownik może odpowiadać na konkretną wiadomość (wątek)                                                    | Średni    |
| PrivateChats   | Użytkownik może dołączać załączniki (pliki) do wiadomości                                                    | Wysoki    |
| Nests          | Użytkownik może utworzyć nesta (społeczność) — system generuje 6-znakowy `JoinCode`                          | Krytyczny |
| Nests          | Użytkownik może dołączyć do nesta znając `JoinCode`                                                          | Krytyczny |
| Nests          | Właściciel nesta może edytować jego nazwę i logo                                                             | Wysoki    |
| Nests          | Właściciel może usunąć nesta                                                                                 | Wysoki    |
| Nests          | Członkowie mogą opuścić nesta                                                                                | Średni    |
| Text Channels  | Użytkownik (właściciel nesta) może tworzyć, edytować i usuwać kanały tekstowe                                | Wysoki    |
| Text Channels  | Członkowie mogą wysyłać, edytować i usuwać wiadomości w kanale (z załącznikami i odpowiedziami)              | Krytyczny |
| Voice Channels | Właściciel nesta może tworzyć, edytować i usuwać kanały głosowe                                              | Średni    |
| Notifications  | System emituje w czasie rzeczywistym zdarzenia o nowej wiadomości, zaproszeniu, zmianie struktury nesta itp. | Krytyczny |
| API            | System udostępnia dokumentację OpenAPI (Swagger UI) w trybie development                                     | Niski     |

---

## 11. Wymagania niefunkcjonalne

| Kategoria                             | Wymaganie                                                                    | Uzasadnienie / realizacja                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **Wydajność**                         | Względnie dobry czas odpowiedzi REST dla prostych odczytów z DB              | Wybór PostgreSQL + EF Core z `AsNoTracking` gdzie to stosowne                  |
| **Wydajność**                         | Powiadomienia real-time powinny docierać do klienta w krótkim czasie         | SignalR WebSocket z fallbackiem                                                |
| **Skalowalność**                      | Dodanie możliwości przechowywania plików użytkowników w zorganizowany sposób | Pliki w SeaweedFS — zewnętrzny store; state aplikacji wyłącznie w DB i cookies |
| **Bezpieczeństwo — uwierzytelnianie** | Hasła przechowywane w formie hasha z solą                                    | `IPasswordHasher<User>` (PBKDF2 z solą, domyślne parametry ASP.NET Identity)   |
| **Bezpieczeństwo — sesja**            | Token JWT niedostępny z poziomu JavaScript na stronie                        | Cookie `HttpOnly`; nazwa konfigurowalna w `appconfig.json`                     |
| **Bezpieczeństwo — walidacja**        | Każde żądanie modyfikujące przechodzi centralną walidację                    | `ValidationBehavior<TRequest, TResponse>` w pipeline MediatR                   |
| **Bezpieczeństwo — autoryzacja**      | Użytkownik nie może modyfikować danych innego konta (chyba że jest adminem)  | `IAuthenticatedUserContext.IsLoggedUserOrAdmin(userId)` w walidatorach         |
| **Użyteczność**                       | Interfejs responsywny, działa na desktopie i mobile                          | Angular Material + Ionic; SCSS z breakpointami                                 |
| **Użyteczność**                       | Dostępność zgodna z wytycznymi Material 3                                    | Komponenty Material mają atrybuty ARIA i wsparcie klawiatury                   |
| **Utrzymywalność**                    | Jasny podział na warstwy; jedna konwencja akcji biznesowych                  | Clean Architecture + CQRS MediatR                                              |
| **Utrzymywalność**                    | Możliwość pracy frontendu bez backendu                                       | Tryb `start:dev:mock` z json-serverem                                          |
| **Przenośność**                       | Uruchomienie infrastruktury plikowej jednym poleceniem                       | `docker compose up -d`                                                         |
| **Niezawodność**                      | Automatyczne rekonekcje klienta SignalR                                      | `withAutomaticReconnect()` po stronie klienta                                  |
| **Dokumentacja**                      | Każdy endpoint udokumentowany w formacie OpenAPI                             | Swashbuckle / Swagger UI                                                       |

---

## 12. Najważniejsze algorytmy i logika

### 12.1 Pipeline walidacji MediatR

Zamiast rozsiewać walidację po kontrolerach, użyto wzorca Pipeline Behavior MediatR:

```csharp
builder.Services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
builder.Services.AddValidatorsFromAssembly(applicationProjectAssembly);
```

Klasa `ValidationBehavior<TRequest, TResponse>` w [ValidationBehavior.cs](Backend/SpamPigeon.WebAPI/ValidationBehavior.cs) zbiera wszystkie zarejestrowane walidatory dla danego requestu, uruchamia je równolegle i rzuca `ValidationException` agregującą błędy. Handler wykonuje się dopiero po sukcesie walidacji. Globalny `UseExceptionHandler` w [Program.cs](Backend/SpamPigeon.WebAPI/Program.cs) konwertuje ten wyjątek na HTTP 400 ze strukturą `{ Errors: [{ PropertyName, ErrorMessage, ErrorCode }] }`.

### 12.2 JWT w ciasteczku HTTP-only + SignalR

Token JWT nie jest przekazywany w nagłówku `Authorization`, lecz w ciasteczku `HttpOnly` (co uniemożliwia kradzież tokena przez XSS). Mechanizm realizowany w dwóch krokach:

1. Handler `CreateTokenCommandHandler` ustawia `Set-Cookie` z tokenem po pomyślnym logowaniu.
2. W konfiguracji JWT Bearer zdarzenie `OnMessageReceived` odczytuje token z ciasteczka, co działa zarówno dla żądań REST, jak i połączeń SignalR (WebSocket nie umożliwia łatwego dodania nagłówka `Authorization` z poziomu przeglądarki).

```csharp
cfg.Events = new JwtBearerEvents {
    OnMessageReceived = context => {
        if (context.Request.Cookies.ContainsKey(authorizationConfig.TokenCookieName))
            context.Token = context.Request.Cookies[authorizationConfig.TokenCookieName];
        return Task.CompletedTask;
    }
};
```

### 12.3 Kontekst zalogowanego użytkownika

Interfejs `IAuthenticatedUserContext` (implementacja [AuthenticatedUserContext.cs](Backend/SpamPigeon.WebAPI/Authentication/AuthenticatedUserContext.cs)) odczytuje claim `NameIdentifier` z `HttpContext.User` i udostępnia metody pomocnicze:

- `IsAuthenticated`,
- `UserId`,
- `IsAdminLogged()`,
- `IsLoggedUserOrAdmin(long targetUserId)` — używane w walidatorach do odrzucania prób modyfikacji cudzych danych.

### 12.4 Propagacja zdarzeń — `RequestResultNotification`

Handler operacji zmieniającej stan (np. `CreatePrivateChatMessageHandler`) po zapisie w DB publikuje powiadomienie:

```csharp
await _mediator.Publish(new RequestResultNotification {
    NotificationName = "PrivateChatMessageCreated",
    UsersToNotify = [ senderId, receiverId ],
    NotificationContent = dto
});
```

`RequestResultNotificationHandler` (w `SpamPigeon.WebAPI/NotificationHandlers/`) subskrybuje wszystkie notyfikacje i wysyła je przez `IHubContext<AppHub>.Clients.Users(targetIds).SendAsync(name, payload)`. Dzięki temu logika powiadomień jest w jednym miejscu i odsprzęgnięta od handlerów.

### 12.5 Generacja `JoinCode` dla nesta

W [CreateNestCommand.cs](Backend/SpamPigeon.Application/Requests/Nests/CreateNestCommand.cs):

```csharp
newNest.JoinCode = Guid.NewGuid().ToString()[..6];
```

Kod jest 6-znakowym prefiksem nowego GUID-a — łatwy do udostępnienia ustnie. Domyślnie tworzony jest też kanał tekstowy `general` i głosowy `General`.

### 12.6 Walidacja biznesowa zaproszeń

Walidator `CreateFriendshipInvitationCommandValidator` wykonuje łańcuch asynchronicznych sprawdzeń:

1. Nadawca istnieje i jest użytkownikiem zalogowanym (lub adminem).
2. Odbiorca istnieje (lookup po nicku).
3. Nadawca ≠ odbiorca.
4. Nie istnieje już aktywne zaproszenie w tę samą stronę.
5. Nie są już znajomymi.

Wszystko w jednym walidatorze, z dostępem do `IAppDbContext` przez DI. W razie niespełnienia któregoś warunku użytkownik otrzymuje opisowy błąd walidacji.

### 12.7 Reaktywny model danych na froncie

Zamiast ręcznego wywoływania `HttpClient.get` i subskrypcji, serwisy Angularowe korzystają z `rxResource` i `signal`:

```ts
readonly nests = rxResource({
    params: () => this.events.nestsVersion(),
    stream: () => this.http.get<NestDTO[]>(...)
});
```

Każdy odpowiedni `*-events-service.ts` wystawia signal wersji — zmiana wersji automatycznie wyzwala ponowne pobranie. Dodatkowo `*-notification-service.ts` podpięty pod SignalR zwiększa ten signal po otrzymaniu zdarzenia, co daje natychmiastowe odświeżenie UI bez polowania po komponentach.

---

## 13. Endpointy REST API

Wszystkie endpointy wymagają uwierzytelnienia, z wyjątkiem `POST /api/users` (rejestracja) i `POST /api/tokens` (logowanie).

### 13.1 Users — `/api/users`

| Metoda | Ścieżka           | MediatR             | Opis                            |
| ------ | ----------------- | ------------------- | ------------------------------- |
| GET    | `/api/users`      | `GetUsersQuery`     | Lista użytkowników (z filtrami) |
| GET    | `/api/users/{id}` | `GetUserQuery`      | Pojedynczy użytkownik           |
| POST   | `/api/users`      | `CreateUserCommand` | Rejestracja                     |
| PUT    | `/api/users`      | `UpdateUserCommand` | Aktualizacja profilu            |
| DELETE | `/api/users/{id}` | `DeleteUserCommand` | Usunięcie konta                 |

### 13.2 Tokens — `/api/tokens`

| Metoda | Ścieżka       | MediatR              | Opis                       |
| ------ | ------------- | -------------------- | -------------------------- |
| POST   | `/api/tokens` | `CreateTokenCommand` | Logowanie → Set-Cookie JWT |
| DELETE | `/api/tokens` | `DeleteTokenCommand` | Wylogowanie → unset cookie |

### 13.3 Friendships — `/api/friendships`

| Metoda | Ścieżka                        | MediatR                              | Opis                                        |
| ------ | ------------------------------ | ------------------------------------ | ------------------------------------------- |
| GET    | `/api/friendships`             | `GetFriendshipsQuery`                | Lista znajomych                             |
| POST   | `/api/friendships`             |                                      | Tworzenie relacji po akceptacji zaproszenia |
| DELETE | `/api/friendships`             | `DeleteFriendshipCommand`            | Usunięcie znajomego                         |
| GET    | `/api/friendships/invitations` | `GetFriendshipInvitationsQuery`      | Zaproszenia przychodzące/wychodzące         |
| POST   | `/api/friendships/invitations` | `CreateFriendshipInvitationCommand`  | Wysłanie zaproszenia po nicku               |
| PUT    | `/api/friendships/invitations` | `ApproveFriendshipInvitationCommand` | Akceptacja zaproszenia                      |
| DELETE | `/api/friendships/invitations` | `DeleteFriendshipInvitationCommand`  | Odrzucenie / wycofanie                      |

### 13.4 PrivateChats — `/api/private-chats`

Patrz [PrivateChatsController.cs](Backend/SpamPigeon.WebAPI/Controllers/PrivateChatsController.cs).

| Metoda | Ścieżka                            | MediatR                           |
| ------ | ---------------------------------- | --------------------------------- |
| GET    | `/api/private-chats`               | `GetPrivateChatsQuery`            |
| GET    | `/api/private-chats/{id}`          | `GetPrivateChatQuery`             |
| POST   | `/api/private-chats`               | `CreatePrivateChatCommand`        |
| DELETE | `/api/private-chats/{id}`          | `DeletePrivateChatCommand`        |
| GET    | `/api/private-chats/messages`      | `GetPrivateChatMessagesQuery`     |
| GET    | `/api/private-chats/messages/{id}` | `GetPrivateChatMessageQuery`      |
| POST   | `/api/private-chats/messages`      | `CreatePrivateChatMessageCommand` |
| PUT    | `/api/private-chats/messages`      | `UpdatePrivateChatMessageCommand` |
| DELETE | `/api/private-chats/messages/{id}` | `DeletePrivateChatMessageCommand` |

### 13.5 Nests — `/api/nests`

Patrz [NestsController.cs](Backend/SpamPigeon.WebAPI/Controllers/NestsController.cs).

| Metoda | Ścieżka                                         | MediatR                               |
| ------ | ----------------------------------------------- | ------------------------------------- |
| GET    | `/api/nests`                                    | `GetNestsQuery`                       |
| GET    | `/api/nests/{id}`                               | `GetNestQuery`                        |
| POST   | `/api/nests`                                    | `CreateNestCommand`                   |
| PUT    | `/api/nests`                                    | `UpdateNestCommand`                   |
| DELETE | `/api/nests/{id}`                               | `DeleteNestCommand`                   |
| POST   | `/api/nests/users`                              | `AddNestUserCommand`                  |
| DELETE | `/api/nests/users`                              | `DeleteNestUserCommand`               |
| GET    | `/api/nests/voice-channels`                     | `GetNestVoiceChannelsQuery`           |
| GET    | `/api/nests/voice-channels/{id}`                | `GetNestVoiceChannelQuery`            |
| POST   | `/api/nests/voice-channels`                     | `CreateNestVoiceChannelCommand`       |
| PUT    | `/api/nests/voice-channels`                     | `UpdateNestVoiceChannelCommand`       |
| DELETE | `/api/nests/voice-channels/{id}`                | `DeleteNestVoiceChannelCommand`       |
| GET    | `/api/nests/text-channels`                      | `GetNestTextChannelsQuery`            |
| GET    | `/api/nests/text-channels/{id}`                 | `GetNestTextChannelQuery`             |
| POST   | `/api/nests/text-channels`                      | `CreateNestTextChannelCommand`        |
| PUT    | `/api/nests/text-channels`                      | `UpdateNestTextChannelCommand`        |
| DELETE | `/api/nests/text-channels/{id}`                 | `DeleteNestTextChannelCommand`        |
| GET    | `/api/nests/text-channels/{channelId}/messages` | `GetNestTextChannelMessagesQuery`     |
| GET    | `/api/nests/text-channels/messages/{id}`        | `GetNestTextChannelMessageQuery`      |
| POST   | `/api/nests/text-channels/messages`             | `CreateNestTextChannelMessageCommand` |
| PUT    | `/api/nests/text-channels/messages`             | `UpdateNestTextChannelMessageCommand` |
| DELETE | `/api/nests/text-channels/messages/{id}`        | `DeleteNestTextChannelMessageCommand` |

---

## 14. Komunikacja czasu rzeczywistego (SignalR)

### 14.1 Hub

Hub `AppHub` mapowany jest w [Program.cs](Backend/SpamPigeon.WebAPI/Program.cs):

```csharp
app.MapHub<AppHub>("api/listing/notifications");
```

Wymaga uwierzytelnienia (`[Authorize]`). Klient łączy się z nim po udanym logowaniu, a token z ciasteczka jest automatycznie wykorzystywany przy handshake dzięki `JwtBearerEvents.OnMessageReceived`.

### 14.2 Emitowane zdarzenia

Nazwy zdarzeń odpowiadają komendom, po których zostały wyemitowane. Frontendowe serwisy `*-notification-service.ts` subskrybują następujące grupy:

- **PrivateChat**: utworzenie/usunięcie czatu, utworzenie/edycja/usunięcie wiadomości
- **Nest / TextChannel**: utworzenie/usunięcie nesta, dodanie/usunięcie członka, CRUD kanału, CRUD wiadomości w kanale
- **Friendship**: przyjście zaproszenia, akceptacja, odrzucenie, usunięcie znajomości

### 14.3 Retry i rekonekcja

Klient SignalR po stronie Angulara ma włączone `withAutomaticReconnect()`. Po utracie połączenia (np. chwilowa przerwa sieciowa) następuje ponowna próba bez udziału użytkownika.

---

## 15. Przechowywanie plików (SeaweedFS)

### 15.1 Konfiguracja kontenera

Plik [docker-compose.yaml](docker-compose.yaml):

```yaml
services:
  seaweedfs:
    image: chrislusf/seaweedfs:latest
    container_name: seaweedfs
    ports:
      - "9333:9333" # master
      - "8080:8080" # volume
      - "8888:8888" # filer (HTTP API)
    volumes:
      - ./seaweedfs-data:/data
    command: >
      server -dir=/data -master.port=9333 -volume.port=8080 -filer.port=8888 -filer=true
```

### 15.2 Przepływ uploadu

1. Klient koduje plik do `multipart/form-data` (lub base64, w zależności od scenariusza) i wysyła go do backendu wraz z wiadomością.
2. Backend przekazuje zawartość do SeaweedFS przez HTTP do filera (`POST http://localhost:8888/<ścieżka>`).
3. SeaweedFS zwraca ścieżkę / identyfikator — backend zapisuje go w polu `FilePath` odpowiedniej encji (`PrivateChatMessageFile.FilePath`, `NestTextChannelMessageFile.FilePath`).
4. Przy pobieraniu pliku klient używa `FilePath` do bezpośredniego pobrania z filera.

### 15.3 Dlaczego to rozwiązanie jest lepsze od poprzedniego

Wcześniejsza wersja schematu przechowywała zawartość pliku jako `text` (format bae64) wprost w PostgreSQL. Migracja `20260326212751_ReplaceFileDataByFilePath` przeniosła tę odpowiedzialność do SeaweedFS. Korzyści: mniejsze obciążenie bazy, szybsze backupy, łatwiejsze skalowanie storage'u.

---

## 16. Problemy napotkane podczas implementacji

Poniższe problemy i ich rozwiązania.

### 16.1 Duże pliki w bazie

**Problem.** Początkowo załączniki do wiadomości trzymano jako `text` (base64) w PostgreSQL. Wraz ze wzrostem liczby wiadomości rosły rozmiary zapytań `SELECT`, a klient musiał dekodować base64 do wyświetlenia obrazka.

**Rozwiązanie.** Przeniesienie plików do SeaweedFS i przechowywanie w DB wyłącznie ścieżki (`FilePath`). Zaimplementowane w migracji `20260326212751_ReplaceFileDataByFilePath`. Po tej zmianie usunięto też walidację zawartości base64 (commit `b95274c Remove base64 validation`), która stała się zbędna.

### 16.2 Walidacja rozsiana po kontrolerach

**Problem.** Pierwotnie walidacja wykonywała się ręcznie w każdym endpoint'cie, co prowadziło do duplikacji kodu i niespójności formatu błędów.

**Rozwiązanie.** Wprowadzono `ValidationBehavior<TRequest, TResponse>` jako `IPipelineBehavior` MediatR zarejestrowany w DI. Każdy walidator (FluentValidation) jest automatycznie podpinany — wystarczy stworzyć klasę dziedziczącą z `AbstractValidator<TRequest>`. Błędy są jednolicie serializowane przez globalny exception handler.

### 16.3 Autoryzacja SignalR z tokenem w ciasteczku

**Problem.** Trzymanie tokena w `localStorage` jest podatne na XSS.

**Rozwiązanie.** Token umieszczono w ciasteczku `HttpOnly`. Konfiguracja JWT Bearer dostarcza `OnMessageReceived`, które odczytuje token z ciasteczka zarówno dla żądań REST, jak i połączeń SignalR (ponieważ ciasteczka są wysyłane automatycznie przez przeglądarkę). Dodatkowo CORS skonfigurowany został z `AllowCredentials()` — bez tego przeglądarka nie wysłałaby ciasteczka cross-origin.

### 16.4 Spójność powiadomień po operacji CRUD

**Problem.** Po każdej operacji modyfikującej trzeba było poinformować zainteresowanych klientów — rozsiewanie kodu `IHubContext.SendAsync` po handlerach powodowało bałagan.

**Rozwiązanie.** Wzorzec Notification: każdy handler po sukcesie publikuje `RequestResultNotification`, a pojedynczy `RequestResultNotificationHandler` odpowiada za kierowanie notyfikacji do właściwych użytkowników przez SignalR. Handler logiki biznesowej nie zna już szczegółów dotyczących transportu real-time.

### 16.5 Duplikacja fetchowania danych użytkownika

**Problem.** Wiele widoków front-endu (lista znajomych, lista członków nesta, autorzy wiadomości) wymagało tych samych pól użytkownika (nick, displayed name, avatar). Fetchowanie w każdym z nich osobno prowadziło do redundancji i opóźnień.

**Rozwiązanie.** Wyodrębniono `UserViewModelService`, który centralnie wzbogaca kolekcje encji o pola user-centric, korzystając z pojedynczego cache'u użytkowników.

### 16.6 Brak synchronizacji po operacji real-time

**Problem.** Po przyjściu zdarzenia SignalR trzeba było odświeżyć konkretne listy w UI — wywoływanie `load()` na wszystkich serwisach byłoby wyjątkowo niewydajne.

**Rozwiązanie.** Signalowy event bus w `core/services/events/*` — każdy zasób korzysta z `rxResource` parametryzowanego signalem wersji. Handler notyfikacji zwiększa odpowiedni signal, co automatycznie wyzwala pojedyncze, celowane ponowne pobranie.

---

## 17. Jak uruchomić aplikację

### 17.1 Wymagania środowiska

- **.NET 8 SDK**
- **Node.js 20+** (LTS)
- **Docker Desktop** (do uruchomienia SeaweedFS)
- **PostgreSQL 15+** — lokalnie lub jako kontener; domyślnie oczekiwana baza to `SpamPigeonTestDb` na `localhost:5432` (użytkownik `postgres`, hasło `admin`)

### 17.2 Konfiguracja backendu

Plik [Backend/SpamPigeon.WebAPI/appconfig.json](Backend/SpamPigeon.WebAPI/appconfig.json) musi zawierać:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "<postgresql connection string>"
  },
  "AuthorizationConfig": {
    "JWTKey": "<min. 32 znaki — w repo znajduje się domyślny klucz>",
    "JWTIssuer": "<backend url>",
    "JWTAudience": "<backend url>",
    "TokenCookieName": "access-token-cookie"
  }
}
```

### 17.3 Uruchomienie krok po kroku

```bash
# 1. Sklonuj repo i wejdź do katalogu głównego
git clone <repo> SpamPigeon && cd SpamPigeon

# 2. Uruchom SeaweedFS
docker compose up -d

# 3. Utwórz bazę danych

# 4. Zastosuj migracje EF Core
cd Backend/SpamPigeon.WebAPI
dotnet tool install --global dotnet-ef   # jednorazowo, jeśli brak
dotnet ef database update

# 5. Uruchom backend (domyślnie port 5154)
dotnet run

# 6. W drugim terminalu uruchom frontend
cd ../../frontend/spam-pigeon
npm install
ng serve
```

Swagger UI dostępny pod `http://localhost:5154/swagger` (w trybie Development ścieżka `/` przekierowuje do Swaggera).

### 17.4 Tryb mock (bez backendu)

Aby rozwijać frontend bez backendu, uruchom:

```bash
cd frontend/spam-pigeon
npm run start:dev:mock
```

Skrypt podnosi `json-server` (port 3000) i serwer dev Angulara skonfigurowany z `enviroment.mock.ts`.

---

## 18. Znane ograniczenia i obszary do poprawy

- **Cookie `Secure=false`** — w [CreateTokenCommand.cs](Backend/SpamPigeon.Application/Requests/Tokens/CreateTokenCommand.cs) znajduje się komentarz TODO przypominający o włączeniu flagi `Secure` po wdrożeniu HTTPS w produkcji.
- **Token JWT ma 10-letni czas życia** — wygodne w dev, niebezpieczne w produkcji. Zalecane skrócenie i wprowadzenie refresh tokenów.
- **Polityka CORS `AllowAll`** — pozwala na połączenia z dowolnego origin'a (z credentials), co jest akceptowalne w trybie lokalnym, ale musi zostać zawężone przed wdrożeniem.
- **Brak pipeline'u CI/CD** — katalog `.github/workflows/` jest pusty. Warto dodać minimalny workflow: build backend + frontend, lint, test.
- **Brak rate limiting i ochrony przed brute force** w endpointcie logowania — kolejny krok przed produkcją.
-  **Mało funkcjonalności** - aplikacja względem konkurencji posiada mało dostępnych funkcji. Aplikacje trzeba rozbudować.

---

## 19 Słownik pojęć

| Termin                   | Definicja                                                                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Nest**                 | Prywatna przestrzeń społecznościowa (odpowiednik „serwera" w Discordzie). Posiada właściciela, członków oraz kanały tekstowe i głosowe. |
| **JoinCode**             | 6-znakowy kod dołączeniowy do nesta, generowany z prefiksu GUID-a przy tworzeniu nesta.                                                 |
| **Channel (kanał)**      | Podjednostka w obrębie nesta — tekstowa (wiadomości) lub głosowa (rozmowa audio).                                                       |
| **Friendship**           | Obustronna relacja znajomości między dwoma użytkownikami, powstaje po akceptacji zaproszenia.                                           |
| **FriendshipInvitation** | Jednokierunkowe zaproszenie do znajomych; po akceptacji przekształca się we `Friendship`.                                               |
| **PrivateChat**          | Czat 1:1 między dwoma użytkownikami — automatycznie tworzony przy pierwszej wymianie.                                                   |
| **MediatR Command**      | Operacja zmieniająca stan (`CreateX`, `UpdateX`, `DeleteX`).                                                                            |
| **MediatR Query**        | Operacja tylko odczytująca (`GetX`, `GetXs`).                                                                                           |
| **Pipeline Behavior**    | Komponent wstawiony w łańcuch obsługi MediatR, wykonujący się przed właściwym handlerem (np. walidacja).                                |
| **DTO**                  | Data Transfer Object — obiekt przekazywany między warstwą API a klientem.                                                               |
| **SignalR Hub**          | Punkt końcowy typu WebSocket w ASP.NET Core służący do dwukierunkowej komunikacji real-time.                                            |

---

## 20. Załączniki — mapa plików źródłowych

### Backend — bootstrap i konfiguracja

- [Backend/SpamPigeon.WebAPI/Program.cs](Backend/SpamPigeon.WebAPI/Program.cs) — DI, JWT, CORS, SignalR, Swagger, ExceptionHandler
- [Backend/SpamPigeon.WebAPI/appconfig.json](Backend/SpamPigeon.WebAPI/appconfig.json) — connection string i konfiguracja JWT
- [Backend/SpamPigeon.WebAPI/ValidationBehavior.cs](Backend/SpamPigeon.WebAPI/ValidationBehavior.cs) — pipeline walidacji MediatR

### Backend — warstwa prezentacji

- [Backend/SpamPigeon.WebAPI/Controllers/UsersController.cs](Backend/SpamPigeon.WebAPI/Controllers/UsersController.cs)
- [Backend/SpamPigeon.WebAPI/Controllers/TokensController.cs](Backend/SpamPigeon.WebAPI/Controllers/TokensController.cs)
- [Backend/SpamPigeon.WebAPI/Controllers/FriendshipsController.cs](Backend/SpamPigeon.WebAPI/Controllers/FriendshipsController.cs)
- [Backend/SpamPigeon.WebAPI/Controllers/PrivateChatsController.cs](Backend/SpamPigeon.WebAPI/Controllers/PrivateChatsController.cs)
- [Backend/SpamPigeon.WebAPI/Controllers/NestsController.cs](Backend/SpamPigeon.WebAPI/Controllers/NestsController.cs)
- [Backend/SpamPigeon.WebAPI/Hubs/AppHub.cs](Backend/SpamPigeon.WebAPI/Hubs/AppHub.cs)
- [Backend/SpamPigeon.WebAPI/Authentication/AuthenticatedUserContext.cs](Backend/SpamPigeon.WebAPI/Authentication/AuthenticatedUserContext.cs)
- [Backend/SpamPigeon.WebAPI/NotificationHandlers/RequestResultNotificationHandler.cs](Backend/SpamPigeon.WebAPI/NotificationHandlers/RequestResultNotificationHandler.cs)

### Backend — warstwa aplikacji

- [Backend/SpamPigeon.Application/Requests/](Backend/SpamPigeon.Application/Requests/) — 44 komendy i zapytania
- [Backend/SpamPigeon.Application/Mapping/MappingProfile.cs](Backend/SpamPigeon.Application/Mapping/MappingProfile.cs)
- [Backend/SpamPigeon.Application/Notifications/RequestResultNotification.cs](Backend/SpamPigeon.Application/Notifications/RequestResultNotification.cs)
- [Backend/SpamPigeon.Application/Authentication/IAuthenticatedUserContext.cs](Backend/SpamPigeon.Application/Authentication/IAuthenticatedUserContext.cs)
- [Backend/SpamPigeon.Application/Common/AuthorizationConfig.cs](Backend/SpamPigeon.Application/Common/AuthorizationConfig.cs)

### Backend — warstwa danych

- [Backend/SpamPigeon.Database/AppDbContext.cs](Backend/SpamPigeon.Database/AppDbContext.cs)
- [Backend/SpamPigeon.Database/Models/](Backend/SpamPigeon.Database/Models/) — 12 encji
- [Backend/SpamPigeon.Database/Migrations/](Backend/SpamPigeon.Database/Migrations/) — 10 migracji

### Frontend

- [frontend/spam-pigeon/src/app/app.ts](frontend/spam-pigeon/src/app/app.ts)
- [frontend/spam-pigeon/src/app/app.config.ts](frontend/spam-pigeon/src/app/app.config.ts)
- [frontend/spam-pigeon/src/app/app.routes.ts](frontend/spam-pigeon/src/app/app.routes.ts)
- [frontend/spam-pigeon/src/app/core/services/](frontend/spam-pigeon/src/app/core/services/)
- [frontend/spam-pigeon/src/app/features/](frontend/spam-pigeon/src/app/features/)
- [frontend/spam-pigeon/src/enviroments/enviroment.ts](frontend/spam-pigeon/src/enviroments/enviroment.ts)
- [frontend/spam-pigeon/angular.json](frontend/spam-pigeon/angular.json)
- [frontend/spam-pigeon/package.json](frontend/spam-pigeon/package.json)

### Infrastruktura

- [docker-compose.yaml](docker-compose.yaml) — SeaweedFS
- [.gitignore](.gitignore)
- [README.md](README.md)

---
