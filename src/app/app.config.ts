import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from "@angular/core";
import { provideRouter } from "@angular/router";
import { routes } from "./app.routes";
import { provideClientHydration, withEventReplay } from "@angular/platform-browser";
import { provideHttpClient, withFetch, withInterceptors } from "@angular/common/http";
import { credentialsInterceptor } from "./core/interceptor/credentials.interceptor";
import { csrfHeaderInterceptor } from "./core/interceptor/csrf-header.interceptor";
import { authErrorInterceptor } from "./core/interceptor/auth-error.interceptor";
import { authInterceptor } from "./core/interceptor/auth.interceptor";
import { mockApiInterceptor } from "./core/interceptor/mock-api.interceptor";
import { AuthService } from "./services/api-services/auth.service";


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideAppInitializer(() => {
      return inject(AuthService).initialize()
    }),
    provideHttpClient(
      withFetch(),
      withInterceptors([
        credentialsInterceptor,
        csrfHeaderInterceptor,
        authErrorInterceptor,
        authInterceptor,
        mockApiInterceptor
      ])
    )
  ]
};