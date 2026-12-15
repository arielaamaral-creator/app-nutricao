# Nutri de Bolso para Android

Casca Android (Capacitor) do app publicado no GitHub Pages. Ela abre o mesmo app (as atualizações
chegam sozinhas, sem reinstalar) e acrescenta o que o navegador não consegue:

- **Health Connect**: treinos, passos e calorias do relógio (Zepp/Amazfit) entram direto, sem servidor.
- **Lembrete do check-in** agendado no próprio celular (notificação na hora certa).

O APK é gerado pelo GitHub Actions (`.github/workflows/android.yml`) e publicado na release
`android`. Nada de dados pessoais nem receitas de livros vai neste repositório: as receitas entram
pelo próprio app (Receitas → Importar, ou pela sincronização).

Assinatura: com os segredos `ANDROID_KEYSTORE_B64` e `ANDROID_KEY_PASSWORD` no repositório, as versões novas
instalam por cima. Sem eles, cada build usa uma chave descartável. A chave nunca fica no repositório.
