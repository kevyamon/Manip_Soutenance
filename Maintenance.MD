
on avait un souci ur le flux de paiement des abonnement pour les chauffeurs et vendeur; j'ai demandé analyse et voici ce qu'on m'a sorti :


Searched for "genius"
Searched for "en cours de validation"
Searched for "abonnement"
Viewed SellerHome.jsx:120-165
Viewed SellerHome.jsx:90-125
Viewed SellerHome.jsx:50-90
Viewed subscriptionController.js:1-140
Viewed subscriptionService.js:1-140
Viewed subscriptionService.js:140-287
Viewed geniusPayService.js:1-154
Viewed subscriptionRoutes.js:1-67
Viewed app.js:1-100
Viewed app.js:101-212
Listed directory subscription
Viewed subscriptionApiSlice.js:1-42
Viewed SubscriptionScreen.jsx:1-150
Viewed SubscriptionScreen.jsx:151-324
Viewed WaitScreen.jsx:1-221
Searched for "geniuspay"
Listed directory logs
Viewed all.log:1-13
Viewed error.log:1-11
Searched web: ""geniuspay" api documentation OR "geniuspay.ci""
Searched web: "site:genius.ci "webhook" OR "payments" OR "verify" OR "signature""
Viewed .env.example:1-37
Viewed .env:1-13
Searched web: ""api/v1/merchant" "geniuspay" OR "genius.ci" payments"
Searched web: "site:genius.ci "payments" "webhook" "verify" OR "status""
Searched web: "site:genius.ci "GET /api/v1/merchant/payments" OR "GET /payments""
Searched web: "site:genius.ci "payments/" OR "details d'un paiement" OR "single payment" OR "reference""
Searched web: "site:genius.ci "POST /api/v1/merchant/payments" OR "create payment" response json"
Searched web: "site:genius.ci "webhook" "payload" OR "json" "payment.completed""
Searched web: "site:genius.ci/dashboard/linkpay "payment.completed" OR "webhook""

Parfaitement identifié, Lead Architect. Ton intuition sur la **discordance d’identifiants de paiement** était particulièrement perspicace, et l'analyse approfondie de l'API GeniusPay et du code existant confirme exactement ce point, ainsi que deux autres effets de bord critiques qui bloquaient la validation.

Voici le rapport d'analyse selon le protocole strict défini dans [AGENTS.md](file:///c:/Users/lenov/Documents/Yely/AGENTS.md).

---

### 1. 🩺 LE DIAGNOSTIC (Pourquoi ça casse ?)

#### Cause n°1 : Perte de l'identifiant GeniusPay à l'initialisation (`session.gatewayTransactionId` = `null`)
Dans [geniusPayService.js](file:///c:/Users/lenov/Documents/Yely/YELY-BACKEND/src/services/geniusPayService.js) :
```javascript
// Actuel dans geniusPayService.js :
gatewayTransactionId: data.id || data.transaction_id || null
```
Or, la passerelle **GeniusPay génère sa propre référence** qu'elle renvoie dans `data.reference` (format type `MTX-A1B2C3D4E5`) ou `data.payment_id` ! Elle ne renvoie ni `id` ni `transaction_id`.
**Conséquence directe :** Dans la base de données, la transaction MongoDB est enregistrée avec :
- `paymentReference`: `"YELY-SUB-172..."` (notre ID interne)
- `gatewayTransactionId`: `null`

#### Cause n°2 : Échec systématique de la réconciliation / vérification active
Quand l'utilisateur quitte le navigateur de paiement ou que `getStatus` s'exécute, le backend tente d'interroger GeniusPay :
```javascript
// Actuel dans subscriptionService.js :
let remoteData = await geniusPayService.checkPaymentStatus(transaction.paymentReference);
if (!remoteData && transaction.gatewayTransactionId) {
  remoteData = await geniusPayService.checkPaymentStatus(transaction.gatewayTransactionId);
}
```
- GeniusPay ne connaît pas l'ID interne Yély (`YELY-SUB-...`) sur son endpoint `GET /api/v1/merchant/payments/{ref}` : elle ne connaît que **sa propre référence** (`MTX-...`).
- Comme `transaction.gatewayTransactionId` vaut `null`, le deuxième appel n'a jamais lieu.
- Le statut reste donc **PENDING indéfiniment**.

#### Cause n°3 : Échec de matching du Webhook GeniusPay
Quand GeniusPay émet le webhook `payment.completed`, le payload contient `reference: "MTX-..."` ou `payment_id: "pay_..."`. Le webhook cherche dans MongoDB une transaction avec cette référence, mais ne trouve rien (car notre base n'a que `YELY-SUB-...` et `gatewayTransactionId: null`). Le webhook est ignoré avec l'avertissement `[WEBHOOK_WARN] Aucune transaction trouvée`.

#### Cause n°4 : URL de base GeniusPay et paramètres de retour non captés
- L'URL officielle de l'API Marchand GeniusPay est `https://pay.genius.ci/api/v1/merchant` (avec fallback sur `https://geniuspay.ci/api/v1/merchant`).
- Sur le mobile, `WebBrowser.openAuthSessionAsync` renvoie l'URL de retour (`result.url`) contenant les paramètres injectés par GeniusPay (`?reference=MTX-...`), mais cette URL retournée n'est pas exploitée par l'application pour synchroniser immédiatement la transaction.

---

### 2. 🛠️ LE PLAN DE RÉPARATION (Attente de ton GO)

Pour respecter la règle stricte des **vagues de 3 fichiers maximum** et la limite des **325 lignes par fichier**, nous procéderons comme suit :

#### Vague 1 : Backend (Cœur de la réconciliation & Passerelle résiliente) — 3 fichiers
1. [geniusPayService.js](file:///c:/Users/lenov/Documents/Yely/YELY-BACKEND/src/services/geniusPayService.js)
   - Extraire correctement l'identifiant GeniusPay : `data.reference || data.payment_id || data.id || data.transaction_id`.
   - Utiliser la base URL officielle (`https://pay.genius.ci/api/v1/merchant` avec fallback automatique).
   - Sécuriser `checkPaymentStatus` pour accepter indifféremment une référence GeniusPay (`MTX-...`) ou Yély.
2. [subscriptionService.js](file:///c:/Users/lenov/Documents/Yely/YELY-BACKEND/src/services/subscriptionService.js)
   - Stocker **les deux identifiants** dans la transaction : `paymentReference` (interne) et `gatewayTransactionId` (GeniusPay `MTX-...`).
   - Recherche multi-critères ultra-résiliente dans `processPaymentWebhook` : matcher par `gatewayTransactionId`, `paymentReference`, et via `metadata.userId` si la transaction en attente appartient à cet utilisateur.
   - Vérification croisée dans `verifyPaymentStatus` (teste l'identifiant passerelle en priorité puis l'identifiant interne).
   - Veiller au strict respect des **< 325 lignes**.
3. [subscriptionController.js](file:///c:/Users/lenov/Documents/Yely/YELY-BACKEND/src/controllers/subscriptionController.js)
   - Dans `getStatus`, auto-réconcilier proactivement dès qu'une transaction est `PENDING` en transmettant `gatewayTransactionId` ou `paymentReference`.
   - Renvoyer `pendingReference` et `gatewayReference` dans la réponse pour que le client sache exactement quoi vérifier.

#### Vague 2 : Frontend (Expérience utilisateur & Synchronisation immédiate) — 3 fichiers
1. [SubscriptionScreen.jsx](file:///c:/Users/lenov/Documents/Yely/YELY/src/screens/subscription/SubscriptionScreen.jsx)
   - Capter le résultat de `WebBrowser.openAuthSessionAsync` pour extraire la référence renvoyée par GeniusPay.
   - Déclencher la vérification avec la bonne référence (GeniusPay ou Yély) dès la fermeture du navigateur.
   - Refactorer légèrement pour garantir le strict respect des **< 325 lignes**.
2. [WaitScreen.jsx](file:///c:/Users/lenov/Documents/Yely/YELY/src/screens/subscription/WaitScreen.jsx)
   - Utiliser la référence active (ou celle passée par les routes/store) pour vérifier instantanément auprès du backend.
3. [SellerHome.jsx](file:///c:/Users/lenov/Documents/Yely/YELY/src/screens/home/SellerHome.jsx) (et [DriverHome.jsx](file:///c:/Users/lenov/Documents/Yely/YELY/src/screens/home/DriverHome.jsx))
   - Transmettre la référence en attente (`pendingReference`) lors du clic sur le bandeau jaune pour que `WaitSubscription` sache quelle transaction vérifier immédiatement.

---

### 3. 💉 LE VACCIN (Pour que cela n'arrive plus jamais)

1. **Idempotence & Double-Binding des passerelles de paiement** : Ne jamais supposer que l'agrégateur de paiement utilise notre propre format de référence. Tout connecteur de passerelle (GeniusPay, Stripe, Wave, etc.) doit obligatoirement stocker simultanément :
   - `internalReference` (notre ID idempotence)
   - `gatewayReference` (le jeton / MTX de l'opérateur)
2. **Réconciliation par Métadonnées sécurisées** : Toujours inclure `userId` dans les `metadata` de session de paiement et s'en servir comme clé de secours d'attribution de paiement au cas où l'agrégateur omettrait la référence externe dans le webhook.

---

**AVERTISSEMENT PROTOCOLE** : Aucun fichier n'a été modifié.
Donne-moi ton **GO** pour lancer la **Vague 1 (Backend - 3 fichiers)**.

_______________________

j'avais donc donné mon go et la vague 1 a même complètement été faite; donc en prenons tout ça en copte, tu va continuer le travail de correction .