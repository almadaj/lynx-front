import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LoginPage } from './login-page';
import { AuthService } from '../../../services/api-services/auth.service';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('não envia o login e marca os campos quando o formulário é inválido', () => {
    const loginSpy = vi.spyOn(authService, 'login');

    component.submit();

    expect(loginSpy).not.toHaveBeenCalled();
    expect(component.loginForm.controls.email.touched).toBe(true);
    expect(component.loginForm.controls.password.touched).toBe(true);
    expect(component.isLoading()).toBe(false);
  });

  it('deve invalidar email incorreto', () => {
    component.loginForm.setValue({
      email: 'email-invalido',
      password: '123456'
    });

    expect(component.loginForm.invalid).toBeTruthy();
  });
});
