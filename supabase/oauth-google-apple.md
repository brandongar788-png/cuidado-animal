# Activar Google y Apple en Cuidado Animal

La app entra con correo y contraseña, y también con **Continuar con Google** y **Continuar con Apple**. Esos dos botones usan OAuth de Supabase. Hasta que completes estos pasos, el correo sigue funcionando y los botones mostrarán un aviso si el proveedor no está activado.

Sustituye `TU-PROYECTO` por el identificador de tu proyecto (aparece en la URL de Supabase: `https://TU-PROYECTO.supabase.co`).

## 1. URLs de la app en Supabase

1. Abre tu proyecto en [Supabase](https://supabase.com/dashboard).
2. Ve a **Authentication → URL Configuration**.
3. En **Site URL** pon la dirección pública de la app, por ejemplo:
   - Producción: `https://tu-dominio.com`
   - Vercel: `https://tu-app.vercel.app`
4. En **Redirect URLs** agrega todas las direcciones desde las que se abrirá la app, una por línea:
   - `http://localhost:5173`
   - `http://localhost:4173`
   - `https://tu-app.vercel.app`
   - `https://tu-dominio.com`
   - Si usas vistas previas de Vercel: `https://*-tu-equipo.vercel.app/**` (o cada URL de preview)
5. Guarda.

La app envía `redirectTo` con el origen actual (`window.location.origin`), así que cada origen que uses tiene que estar en esa lista.

La **Callback URL** que Google y Apple deben conocer es siempre la de Supabase, no la de tu dominio:

```
https://TU-PROYECTO.supabase.co/auth/v1/callback
```

Cópiala también desde **Authentication → Providers**, al abrir Google o Apple.

## 2. Google (Google Cloud)

1. Entra a [Google Cloud Console](https://console.cloud.google.com/) y crea o elige un proyecto.
2. Configura la pantalla de consentimiento OAuth (**APIs y servicios → Pantalla de consentimiento de OAuth**):
   - Tipo: externo (o interno si es solo tu organización).
   - Nombre de la app: `Cuidado Animal`.
   - Correo de soporte y datos de contacto.
   - Ámbitos: `email`, `profile` y `openid`.
3. Ve a **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth**.
4. Tipo de aplicación: **Aplicación web**.
5. En **Orígenes autorizados de JavaScript**:
   - `http://localhost:5173`
   - `https://tu-app.vercel.app`
   - `https://tu-dominio.com`
6. En **URI de redireccionamiento autorizados** pega solo la callback de Supabase:
   - `https://TU-PROYECTO.supabase.co/auth/v1/callback`
7. Crea el cliente y copia el **Client ID** y el **Client Secret**.
8. En Supabase: **Authentication → Providers → Google**.
   - Activa el proveedor.
   - Pega Client ID y Client Secret.
   - Guarda.

En localhost Google permite `http`. En producción usa siempre `https`.

## 3. Apple (Apple ID / iPhone)

Necesitas una cuenta de [Apple Developer](https://developer.apple.com/account) de pago.

### 3.1 App ID

1. **Certificates, Identifiers & Profiles → Identifiers → +**.
2. Elige **App IDs → App**.
3. Description: `Cuidado Animal`.
4. Bundle ID explícito, por ejemplo `com.tudominio.cuidadoanimal`.
5. Marca **Sign In with Apple**.
6. Register.

### 3.2 Service ID (el que usa la web)

1. **Identifiers → + → Services IDs**.
2. Description: `Cuidado Animal Web`.
3. Identifier: por ejemplo `com.tudominio.cuidadoanimal.web`. Este valor es el **Services ID** / Client ID de Apple.
4. Register, ábrelo, marca **Sign In with Apple** y pulsa **Configure**.
5. Primary App ID: el App ID del paso 3.1.
6. **Domains and Subdomains**: `TU-PROYECTO.supabase.co` (sin `https://`).
7. **Return URLs**:
   - `https://TU-PROYECTO.supabase.co/auth/v1/callback`
8. Next → Done → Save.

Apple exige HTTPS en el dominio de retorno. `localhost` no sirve para Sign in with Apple en la web.

### 3.3 Clave privada

1. **Keys → +**.
2. Nombre: `Cuidado Animal Sign In`.
3. Marca **Sign In with Apple** y configúralo con el App ID anterior.
4. Register y **descarga el archivo `.p8`**. Apple solo deja bajarlo una vez.
5. Anota el **Key ID** y el **Team ID** (arriba a la derecha en la cuenta de desarrollador).

### 3.4 Pegar los datos en Supabase

1. En Supabase: **Authentication → Providers → Apple**.
2. Activa el proveedor.
3. **Client IDs**: el Services ID (`com.tudominio.cuidadoanimal.web`).
4. Completa **Secret Key** con el contenido del `.p8`, el Key ID y el Team ID, según los campos que muestre tu panel. Supabase genera el secreto JWT a partir de esos datos.
5. Guarda.

La primera vez que alguien entra con Apple, Apple puede enviar el nombre. Si el usuario elige ocultar su correo, verás una dirección `@privaterelay.appleid.com`: la app la muestra tal cual y la marca como correo privado de Apple.

## 4. Comprobar

1. En la app, abre **Cuenta** (la insignia de conexión).
2. Pulsa **Continuar con Google** o **Continuar con Apple**.
3. Tras aceptar, debes volver a la app con la sesión iniciada.
4. Si cancelas, verás: *Cancelaste el inicio de sesión o no diste permiso*.
5. Si el proveedor sigue apagado: *Ese inicio de sesión todavía no está activado…*
6. Si la URL de retorno no está en la lista: *La dirección de retorno no coincide…*

El inicio con correo y contraseña y el modo local sin internet no dependen de estos pasos.
