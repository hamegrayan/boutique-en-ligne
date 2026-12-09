
# Gestion d'une boutique en ligne

Mini-projet réalisé dans le cadre du module Architecture Microservices
à l'Université Mouloud Mammeri de Tizi-Ouzou (UMMTO).

## 1. Présentation du projet

Ce projet consiste à développer une application de gestion d'une boutique
en ligne basée sur une architecture microservices.

L'application permet de gérer les clients, les produits, les stocks
et les commandes, tout en assurant la communication entre les différents
microservices et la gestion des échecs lors du traitement des commandes.

## 2. Architecture du projet

| Microservice | Port | Rôle |
|---|---|---|
| config-service | 8889 | Configuration centralisée |
| eureka-service | 8761 | Enregistrement et découverte des services |
| gateway-service | 8888 | Point d'entrée unique et routage |
| customer-service | 8081 ou dynamique | Gestion des clients |
| product-service | 8082 | Gestion des produits et des stocks |
| order-service | 8083 | Gestion des commandes |

## 3. Technologies utilisées

- Java
- Spring Boot
- Spring Cloud
- Spring Data JPA
- Spring Cloud OpenFeign
- Spring Cloud Netflix Eureka
- Spring Cloud Gateway
- Spring Cloud LoadBalancer
- Spring Cloud Config
- Spring Boot Actuator
- MySQL
- Maven
- Lombok
- Git et GitHub
- IntelliJ IDEA
- Advanced REST Client (ARC)

## 4. Fonctionnalités principales

### Gestion des clients

- Ajouter, consulter, modifier et supprimer des clients.

### Gestion des produits

- Ajouter, consulter, modifier et supprimer des produits.
- Vérifier la disponibilité des produits.
- Gérer les quantités en stock.
- Enregistrer les mouvements de stock.
- Restaurer le stock en cas d'échec d'une commande.

### Gestion des commandes

- Créer et consulter des commandes.
- Filtrer les commandes par client et par statut.
- Calculer le montant total d'une commande.
- Vérifier l'existence du client.
- Vérifier la disponibilité des produits.
- Mettre à jour les stocks.
- Gérer les échecs de traitement.
- Reprendre le traitement d'une commande en attente.
- Éviter les mises à jour répétées du stock pour une même opération.

### Fonctionnalités de l'architecture

- Communication interservices avec OpenFeign.
- Découverte dynamique des services avec Eureka.
- Routage des requêtes avec API Gateway.
- Répartition de charge entre plusieurs instances.
- Configuration centralisée avec Config Server.
- Supervision des services avec Actuator.

## 5. Prérequis

- JDK 17 ou une version compatible.
- IntelliJ IDEA.
- Maven.
- MySQL.
- Git.
- Un client REST tel que ARC ou Postman.

## 6. Installation du projet

Cloner le dépôt Git :

```bash
git clone https://github.com/hamegrayan/boutique-en-ligne.git
```

L'accès au dépôt nécessite une autorisation tant qu'il est privé.

Ouvrir le dossier boutique-en-ligne dans IntelliJ IDEA,
puis charger les dépendances Maven.

## 7. Configuration des bases de données

Créer les trois bases de données dans MySQL :

```sql
CREATE DATABASE customer_db;
CREATE DATABASE product_db;
CREATE DATABASE order_db;
```

Chaque microservice métier possède sa propre base de données.

La configuration actuelle utilise MySQL sur le port 3306,
avec l'utilisateur root et un mot de passe vide.

Adapter les paramètres de connexion dans les fichiers
application.properties si nécessaire.

Les tables sont créées automatiquement par Hibernate.

## 8. Configuration du Config Server

Dans le fichier :

config-service/src/main/resources/application.properties

Modifier le chemin du dépôt Git selon l'emplacement du projet
sur la machine utilisée.

Exemple :

```properties
spring.cloud.config.server.git.uri=file:///C:/Projets/boutique-en-ligne
spring.cloud.config.server.git.search-paths=config-service
spring.cloud.config.server.git.default-label=main
```

Les fichiers de configuration centralisée se trouvent dans
le dossier config-service :

- customer-service.properties
- product-service.properties
- order-service.properties

## 9. Ordre de démarrage des services

1. Démarrer MySQL.
2. Démarrer ConfigServiceApplication.
3. Démarrer EurekaServiceApplication.
4. Démarrer CustomerServiceApplication.
5. Démarrer ProductServiceApplication.
6. Démarrer OrderServiceApplication.
7. Démarrer GatewayServiceApplication.

L'interface Eureka est accessible à l'adresse :

http://localhost:8761

## 10. Tests des API REST

Les requêtes peuvent être envoyées à travers API Gateway.

| Méthode | URL | Description |
|---|---|---|
| GET | /customers | Liste des clients |
| GET | /customers/1 | Consultation d'un client |
| GET | /products | Liste des produits |
| GET | /products/1 | Consultation d'un produit |
| GET | /orders | Liste des commandes |
| GET | /orders/1 | Consultation d'une commande |
| POST | /orders/preview | Calcul du montant total |
| POST | /orders | Création d'une commande |
| POST | /orders/1/retry | Reprise d'une commande |

Adresse de base : http://localhost:8888

### Exemple de création d'une commande

POST http://localhost:8888/orders

Content-Type: application/json

```json
{
  "customerId": 1,
  "items": [
    {
      "productId": 2,
      "quantity": 1
    }
  ]
}
```

Les identifiants doivent correspondre à des clients et produits existants.

### Statuts des commandes

- PENDING : commande en attente de traitement ou de reprise.
- CONFIRMED : commande confirmée après la mise à jour des stocks.
- FAILED : commande ayant échoué.

## 11. Test du Load Balancing

Arrêter l'instance de customer-service utilisant le port fixe.

Lancer deux instances de CustomerServiceApplication avec
les arguments suivants :

```text
--server.port=0 --eureka.instance.instance-id=${spring.application.name}:${random.value}
```

Activer l'option Allow multiple instances dans IntelliJ IDEA.

Envoyer plusieurs requêtes vers :

http://localhost:8888/customers/instance

Les ports retournés permettent de vérifier la répartition
des requêtes entre les deux instances.

## 12. Configuration centralisée et supervision

Les configurations sont accessibles aux adresses suivantes :

- http://localhost:8889/customer-service/default
- http://localhost:8889/product-service/default
- http://localhost:8889/order-service/default

Les endpoints Actuator permettent de consulter l'état
et les informations des microservices :

- /actuator/health
- /actuator/info

Ces endpoints sont accessibles directement sur les ports
des services concernés.

## 13. Conclusion

Ce projet met en pratique les principaux concepts d'une
architecture microservices : indépendance des services,
communication interservices, découverte dynamique,
routage, répartition de charge et configuration centralisée.

Il intègre également des mécanismes de gestion des échecs
afin d'améliorer la cohérence entre les commandes et les stocks.
