import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens and closes a submenu', () => {
    expect(component.isSubmenuExpanded('Acadêmico')).toBe(false);

    component.toggleSubmenu('Acadêmico');
    expect(component.isSubmenuExpanded('Acadêmico')).toBe(true);

    component.toggleSubmenu('Acadêmico');
    expect(component.isSubmenuExpanded('Acadêmico')).toBe(false);
  });

  it('opens the sidebar with the group expanded when it is collapsed', () => {
    component.close();

    component.toggleSubmenu('Acadêmico');

    expect(component.isOpen()).toBe(true);
    expect(component.isSubmenuExpanded('Acadêmico')).toBe(true);
  });
});
