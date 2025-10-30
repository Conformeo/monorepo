import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { AuthService } from './auth.service';

@Directive({ selector: '[hasRole]' })
export class HasRoleDirective {
  private tpl = inject(TemplateRef<any>);
  private vcr = inject(ViewContainerRef);
  private auth = inject(AuthService);

  @Input('hasRole') set roles(val: string | string[]) {
    const allowed = Array.isArray(val) ? val : [val];
    const role = this.auth.role();
    this.vcr.clear();
    if (role && allowed.includes(role)) {
      this.vcr.createEmbeddedView(this.tpl);
    }
  }
}
