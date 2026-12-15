# Nutri de Bolso para Android

Casca Android (Capacitor) do app publicado no GitHub Pages. Ela abre o mesmo app (as atualizações
chegam sozinhas, sem reinstalar) e acrescenta o que o navegador não consegue:

- **Health Connect**: treinos, passos e calorias do relógio (Zepp/Amazfit) entram direto, sem servidor.
- **Lembrete do check-in** agendado no próprio celular (notificação na hora certa).

O APK é gerado pelo GitHub Actions (`.github/workflows/android.yml`) e publicado na release
`android`. Esta versão do site inclui o acervo pessoal e o PDF. Quem tiver acesso ao site ou ao código pode consultar o livro. Confira a visibilidade antes de publicar.

Assinatura: com os segredos `ANDROID_KEYSTORE_B64` e `ANDROID_KEY_PASSWORD` no repositório, as versões novas
instalam por cima. Sem eles, cada build usa uma chave descartável. A chave nunca fica no repositório.
