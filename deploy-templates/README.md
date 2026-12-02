# strapi-cms-global

![Version: 0.1.0](https://img.shields.io/badge/Version-0.1.0-informational?style=flat-square) ![Type: application](https://img.shields.io/badge/Type-application-informational?style=flat-square) ![AppVersion: 0.1.0](https://img.shields.io/badge/AppVersion-0.1.0-informational?style=flat-square)

A Helm chart for deploying strapi-cms-global to Kubernetes

**Homepage:** <https://github.com/epam/dsdp-strapi-cms-global>

## Maintainers

| Name | Email | Url |
| ---- | ------ | --- |
| DEV Team |  |  |

## Source Code

* <https://github.com/epam/dsdp-strapi-cms-global>

## Values

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| affinity | object | `{}` |  |
| automountServiceAccountToken | bool | `true` |  |
| cdn.publicBaseUrl | string | `"https://cdn.example.com"` |  |
| certificate.issuerName | string | `""` |  |
| certificate.postgres.enabled | bool | `false` |  |
| clusterName | string | `"dev"` |  |
| container.extraEnvVars | string | `""` |  |
| container.extraVolumeMounts | string | `""` |  |
| container.extraVolumes | string | `""` |  |
| container.livenessProbe | string | `"initialDelaySeconds: 30\ntcpSocket:\n  port: http\n"` |  |
| container.port | int | `1337` |  |
| container.readinessProbe | string | `"initialDelaySeconds: 20\ntcpSocket:\n  port: http\n"` |  |
| container.resources | object | `{}` |  |
| container.securityContext | object | `{}` |  |
| container.startupProbe | string | `"tcpSocket:\n  port: http\nperiodSeconds: 10\nfailureThreshold: 18\n"` |  |
| dbchecker.image.pullPolicy | string | `"IfNotPresent"` |  |
| dbchecker.image.repository | string | `"busybox"` |  |
| dbchecker.image.tag | float | `1.32` |  |
| dbchecker.securityContext.allowPrivilegeEscalation | bool | `false` |  |
| dbchecker.securityContext.runAsGroup | int | `1000` |  |
| dbchecker.securityContext.runAsNonRoot | bool | `true` |  |
| dbchecker.securityContext.runAsUser | int | `1000` |  |
| dnsPolicy | string | `"ClusterFirst"` |  |
| dnsWildcard | string | `"example.com"` |  |
| eso.secretStore.kind | string | `"ClusterSecretStore"` |  |
| eso.secretStore.name | string | `"vault"` |  |
| externalSync.enabled | bool | `false` |  |
| externalSync.secretName | string | `"strapi-global-external-sync-token"` |  |
| extraInitContainers | string | `""` |  |
| fullnameOverride | string | `""` |  |
| global.deploymentMode | string | `"production"` |  |
| global.deploymentStrategy | string | `"RollingUpdate"` |  |
| global.imagePullSecrets | list | `[]` |  |
| global.imageRegistry | string | `""` |  |
| image.digest | string | `""` |  |
| image.pullPolicy | string | `"IfNotPresent"` |  |
| image.pullSecrets[0] | string | `"regcred"` |  |
| image.repository | string | `"strapi-cms-global"` |  |
| image.tag | string | `"latest"` |  |
| ingress.allowedIpList | string | `""` |  |
| ingress.count[0].annotations."konghq.com/preserve-host" | string | `"false"` |  |
| ingress.count[0].annotations."konghq.com/protocols" | string | `"http,https"` |  |
| ingress.count[0].annotations."konghq.com/strip-path" | string | `"true"` |  |
| ingress.count[0].className | string | `"kong-admin-tools"` |  |
| ingress.count[0].hosts[0].paths[0].path | string | `"/"` |  |
| ingress.count[0].hosts[0].paths[0].pathType | string | `"ImplementationSpecific"` |  |
| ingress.count[0].postfix | string | `"proxy"` |  |
| ingress.count[0].tls | list | `[]` |  |
| ingress.count[1].annotations."nginx.ingress.kubernetes.io/backend-protocol" | string | `"HTTPS"` |  |
| ingress.count[1].annotations."nginx.ingress.kubernetes.io/proxy-ssl-name" | string | `"istio-ingressgateway.{{ .Release.Namespace }}.svc.cluster.local"` |  |
| ingress.count[1].annotations."nginx.ingress.kubernetes.io/proxy-ssl-secret" | string | `"{{ .Release.Namespace }}/istio-gateway-tls"` |  |
| ingress.count[1].annotations."nginx.ingress.kubernetes.io/proxy-ssl-verify" | string | `"on"` |  |
| ingress.count[1].className | string | `"nginx"` |  |
| ingress.count[1].hosts[0].paths[0].path | string | `"/"` |  |
| ingress.count[1].hosts[0].paths[0].pathType | string | `"ImplementationSpecific"` |  |
| ingress.count[1].postfix | string | `"default"` |  |
| ingress.count[1].serviceName | string | `"istio-ingressgateway"` |  |
| ingress.count[1].servicePort | int | `443` |  |
| ingress.count[1].tls | list | `[]` |  |
| ingress.enabled | bool | `true` |  |
| ingress.host | string | `""` |  |
| locales.default | string | `"en"` |  |
| locales.supported[0] | string | `"en"` |  |
| locales.supported[1] | string | `"fr"` |  |
| nameOverride | string | `""` |  |
| nodeSelector | object | `{}` |  |
| podAnnotations | object | `{}` |  |
| podSecurityContext.fsGroup | int | `1000` |  |
| portalUrl | string | `"https://portal.example.com"` |  |
| postgres.appSecretName | string | `"postgresql-app-secrets"` |  |
| postgres.appSecretPasswordKey | string | `"strapiRolePass"` |  |
| postgres.appSecretUserKey | string | `"strapiRoleName"` |  |
| postgres.database | string | `"strapi"` |  |
| postgres.databaseOverride | string | `""` |  |
| postgres.host | string | `""` |  |
| postgres.integrationSecretName | string | `"postgresql-connection-details"` |  |
| postgres.port | string | `""` |  |
| postgres.ssl.caSecretKey | string | `"cacert"` |  |
| postgres.ssl.enabled | bool | `false` |  |
| replicas | int | `1` |  |
| s3.bucket | string | `"media-uploads"` |  |
| s3.bucketSecretName | string | `"media-uploads"` |  |
| s3.certificateAuthority.private | bool | `false` |  |
| s3.certificateAuthority.secret.key | string | `""` |  |
| s3.certificateAuthority.secret.mountPath | string | `"/etc/x509/s3"` |  |
| s3.certificateAuthority.secret.name | string | `""` |  |
| s3.url | string | `"https://minio.example.com:9000"` |  |
| schedulerName | string | `"default-scheduler"` |  |
| searchIndexer.enabled | bool | `false` |  |
| searchIndexer.secretName | string | `"strapi-search-webhook-token"` |  |
| searchIndexer.timeoutMs | int | `5000` |  |
| searchIndexer.webhookUrl | string | `"http://search-service:8080/_webhook/strapi"` |  |
| service.port | int | `1337` |  |
| service.type | string | `"ClusterIP"` |  |
| serviceAccount.annotations | object | `{}` |  |
| serviceAccount.create | bool | `true` |  |
| serviceAccount.name | string | `""` |  |
| serviceMonitor.enabled | bool | `false` |  |
| serviceMonitor.interval | string | `"15s"` |  |
| serviceMonitor.port | int | `9000` |  |
| serviceMonitor.scrapePath | string | `"/metrics"` |  |
| terminationGracePeriodSeconds | int | `30` |  |
| tolerations | list | `[]` |  |
