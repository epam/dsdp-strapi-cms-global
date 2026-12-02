{{/*
Expand the name of the chart.
*/}}
{{- define "strapi-global.name" }}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "strapi-global.certificate.postgresSecretName" -}}
{{- printf "%s-client-tls-postgres" (include "strapi-global.name" .) | trunc 63 | trimSuffix "-" -}}
{{- end }}

{{/*
Create a default fully qualified app name.
We truncate at 63 chars because some Kubernetes name fields are limited to this (by the DNS naming spec).
If release name contains chart name it will be used as a full name.
*/}}
{{- define "strapi-global.fullname" }}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{/*
Create chart name and version as used by the chart label.
*/}}
{{- define "strapi-global.chart" }}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Common labels
*/}}
{{- define "strapi-global.labels" }}
helm.sh/chart: {{ include "strapi-global.chart" . }}
{{ include "strapi-global.selectorLabels" . }}
{{- if .Chart.AppVersion }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
{{- end }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/*
Selector labels
*/}}
{{- define "strapi-global.selectorLabels" }}
app.kubernetes.io/name: {{ include "strapi-global.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
Create the name of the service account to use
*/}}
{{- define "strapi-global.serviceAccountName" }}
{{- if .Values.serviceAccount.create }}
{{- default (include "strapi-global.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{- define "strapi-global.databaseName" }}
{{- if .Values.postgres.databaseOverride }}
{{- .Values.postgres.databaseOverride }}
{{- else }}
{{- $clusterName := .Values.clusterName | replace "-" "_" }}
{{- $releaseNameSpace := .Release.Namespace | replace "-" "_" }}
{{- printf "%s_%s_%s" $clusterName $releaseNameSpace .Values.postgres.database }}
{{- end }}
{{- end }}

{{- define "strapi-global.bucketName" }}
{{- if .Values.s3.bucketOverride }}
{{- .Values.s3.bucketOverride }}
{{- else }}
{{- printf "%s-%s-%s" .Values.clusterName .Release.Namespace .Values.s3.bucket }}
{{- end }}
{{- end }}

{{- define "strapi-global.publicBaseUrl" }}
{{- .Values.cdn.publicBaseUrl }}
{{- end }}

{{- define "strapi-global.localesConfigMapName" }}
{{- printf "%s-locales" (include "strapi-global.fullname" .) | trunc 63 | trimSuffix "-" }}
{{- end }}
