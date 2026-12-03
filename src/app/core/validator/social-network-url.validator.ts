
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const ALLOWED_DOMAINS: Record<string, string[]> = {
    instagram: ['instagram.com'],
    facebook: ['facebook.com', 'fb.com'],
    youtube: ['youtube.com', 'youtu.be'],
    tiktok: ['tiktok.com'],
    linkedin: ['linkedin.com'],
    whatsapp: ['whatsapp.com', 'wa.me'],
    telegram: ['t.me', 'telegram.me'],
    pinterest: ['pinterest.com', 'pin.it'],
    vk: ['vk.com'],
    x: ['x.com', 'twitter.com']
};

export function socialNetworkUrlValidator(
    socialNetworkName: string
): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value?.trim();

        if (!value) {
            return null;
        }

        const allowedDomains = ALLOWED_DOMAINS[
            socialNetworkName.trim().toLowerCase()
        ];

        if (!allowedDomains) {
            return { unsupportedNetwork: true };
        }

        try {
            const uri = new URL(value);
            const host = uri.hostname.toLowerCase();

            if (
                uri.protocol !== 'https:' ||
                !host ||
                uri.username ||
                uri.password ||
                (uri.port !== '' && uri.port !== '443')
            ) {
                return { invalidSocialNetworkUrl: true };
            }

            const validDomain = allowedDomains.some(domain =>
                host === domain || host.endsWith(`.${domain}`)
            );

            return validDomain
                ? null
                : { invalidSocialNetworkDomain: true };

        } catch {
            return { invalidSocialNetworkUrl: true };
        }
    };
}
