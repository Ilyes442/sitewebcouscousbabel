# Couscous Babel — Guide d'Exploitation, Surveillance et Maintien Opérationnel en Production

Ce document consigne les procédures d'exploitation, de surveillance, de diagnostic et de rollback pour le service **Couscous Babel** déployé en production.

---

## 1. Architecture du Service

- **Application** : Next.js 15.5.12 (React 19, Architecture Islands RSC).
- **Process Manager** : Systemd (`site-couscous.service`).
- **Écoute applicative** : `127.0.0.1:3002` (Base path : `/sitewebcouscousbabel`).
- **Reverse Proxy** : Nginx (port 80 / 443).
- **Routage Nginx** :
  - `location /sitewebcouscousbabel` → Proxy vers `http://127.0.0.1:3002`.
  - `location /images/gallery/` → Alias direct `/var/www/repos/sitewebcouscousbabel/public/images/gallery/`.
  - `location = /logo-couscous-babel.svg` → Alias `/var/www/repos/sitewebcouscousbabel/public/logo-couscous-babel.svg`.
  - `location = /motif-flower.svg` → Alias `/var/www/repos/sitewebcouscousbabel/public/motif-flower.svg`.

---

## 2. Commandes d'Exploitation Quotidienne

### État du service
```bash
systemctl status site-couscous.service
```

### Démarrage, Arrêt, Redémarrage
```bash
# Redémarrage propre
systemctl restart site-couscous.service

# Arrêt d'urgence
systemctl stop site-couscous.service

# Démarrage
systemctl start site-couscous.service
```

### Consultation des journaux (Logs)
```bash
# Suivi en temps réel des logs applicatifs
journalctl -u site-couscous.service -f

# 50 dernières lignes avec timestamps complets
journalctl -u site-couscous.service -n 50 --no-pager

# Logs du reverse-proxy Nginx
tail -f /var/log/nginx/access.log /var/log/nginx/error.log
```

---

## 3. Surveillance Automatisée et Health Checks

La surveillance en production repose sur deux briques complémentaires et pérennes :

### A. Watchdog Systemd Automatisé (Timer toutes les 2 minutes)
Le service et timer systemd utilisateur assurent un contrôle continu et non intrusif :
```bash
# Vérifier l'état du timer et le prochain déclenchement
systemctl --user status site-couscous-monitor.timer
systemctl --user list-timers

# Consulter l'historique d'exécution de la sonde
journalctl --user -u site-couscous-monitor.service -n 30 --no-pager
```

### B. Scripts de Sonde et Télémétrie
Deux sondes sont disponibles :
1. **Sonde Shell complète (`scripts/monitor-production.sh`)** :
   ```bash
   /var/www/repos/sitewebcouscousbabel/scripts/monitor-production.sh
   ```
2. **Sonde Python avec auto-récupération et export JSON (`scripts/healthcheck.py`)** :
   ```bash
   /var/www/repos/sitewebcouscousbabel/scripts/healthcheck.py --check-once --json
   ```
   - Export d'état temps réel : `/var/log/site-couscous/health.json` et `/var/www/repos/sitewebcouscousbabel/public/health.json`
   - Journal d'audit continu : `/var/log/site-couscous/health.log`
   - Rotation automatique des logs : `/etc/logrotate.d/site-couscous` (rotation hebdomadaire, 4 semaines d'historique compressé).
   - Auto-recovery intégré : si `site-couscous.service` ou l'amont Next.js est indisponible, la sonde déclenche un redémarrage automatique et consigne l'incident.

Ce système effectue automatiquement les vérifications suivantes :
1. **Systemd** : Disponibilité et activation automatique au boot (`site-couscous.service`, `nginx.service`).
2. **Process & Mémoire** : PID actif, RSS < 300 Mo (consommation nominale ~60-160 Mo).
3. **Sockets réseau** : Ports `3002` (Next.js) et `80` (Nginx).
4. **Endpoints publics** :
   - `GET /sitewebcouscousbabel` (307 redirect)
   - `GET /sitewebcouscousbabel/fr` (200 OK)
   - `GET /sitewebcouscousbabel/fr/menu` (200 OK)
   - `GET /sitewebcouscousbabel/fr/about` (200 OK)
   - `GET /sitewebcouscousbabel/fr/contact` (200 OK)
   - `GET /sitewebcouscousbabel/fr/gallery` (200 OK)
   - `GET /sitewebcouscousbabel/fr/reviews` (200 OK)
   - `GET /sitewebcouscousbabel/en` (200 OK)
   - `GET /sitewebcouscousbabel/ar` (200 OK)
   - `GET /sitewebcouscousbabel/robots.txt` (200 OK)
   - `GET /sitewebcouscousbabel/sitemap.xml` (200 OK)
5. **API de télémétrie** : `POST /sitewebcouscousbabel/api/track` (200 OK avec validation JSON).
6. **Port amont direct** : `GET http://127.0.0.1:3002/sitewebcouscousbabel/fr` (200 OK).
7. **Alias statiques Nginx** : Validation du chargement direct du logo et des visuels de la galerie.

Code retour : `0` si tout est sain, `1+` en cas d'anomalie.

---

## 4. Procédure de Déploiement et Mise à Jour

Pour garantir le zéro-downtime ou limiter l'interruption au strict minimum :

1. **Sauvegarder le build actuel** :
   ```bash
   cd /var/www/repos/sitewebcouscousbabel
   cp -a .next /tmp/next-backup-$(date +%s)
   ```
2. **Mettre à jour le code et lancer les tests** :
   ```bash
   git pull origin main
   npm test
   ```
3. **Compiler le build de production** :
   ```bash
   npm run build
   ```
4. **Redémarrer le service systemd** :
   ```bash
   systemctl restart site-couscous.service
   ```
5. **Vérifier immédiatement le bon fonctionnement** :
   ```bash
   ./scripts/monitor-production.sh
   ```

---

## 5. Plan de Rollback (Procédure de Retour Arrière Documentée)

En cas d'anomalie critique constatée post-déploiement :

### Scénario A : Échec lors du runtime après déploiement (Restauration immédiate du build)
Si une sauvegarde `.next` a été effectuée dans `/tmp/next-backup-*` :
```bash
systemctl stop site-couscous.service
rm -rf /var/www/repos/sitewebcouscousbabel/.next
cp -a /tmp/next-backup-<TIMESTAMP> /var/www/repos/sitewebcouscousbabel/.next
systemctl start site-couscous.service
./scripts/monitor-production.sh
```

### Scénario B : Régression code ou dysfonctionnement fonctionnel
1. Identifier le commit stable précédent :
   ```bash
   cd /var/www/repos/sitewebcouscousbabel
   git log --oneline -n 5
   ```
2. Revenir au commit sain :
   ```bash
   git reset --hard <COMMIT_HASH_VALIDE>
   ```
3. Recompiler et redémarrer :
   ```bash
   npm run build
   systemctl restart site-couscous.service
   ```
4. Valider l'intégrité :
   ```bash
   npm test
   ./scripts/monitor-production.sh
   ```

---

## 6. Dépannage et Résolution d'Incidents

| Symptôme | Cause probable | Action corrective |
|---|---|---|
| `502 Bad Gateway` sur `/sitewebcouscousbabel` | Next.js arrêté sur le port 3002 | `systemctl status site-couscous`, vérifier `journalctl -u site-couscous -n 30`, puis `systemctl restart site-couscous` |
| `Could not find a production build in the '.next' directory` | Démarrage lancé alors que `.next` est absent ou en cours de compilation | Lancer `npm run build` puis `systemctl restart site-couscous` |
| Saturation mémoire / OOM kill | Fuite mémoire ou pic de requêtes | Vérifier la RAM (`free -h`), vérifier `systemctl show -p MemoryCurrent site-couscous`, redémarrer le service |
| Échec d'accès aux images `/images/gallery/` | Alias Nginx manquant ou permissions | Vérifier les droits sur `/var/www/repos/sitewebcouscousbabel/public/` et tester `nginx -t` |
