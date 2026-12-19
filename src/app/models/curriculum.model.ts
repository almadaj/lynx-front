import { Language, LanguageLevel } from './language.model'

// Espelha o backend (CompanyCurriculumController):
//   GET /api/company/{companyId}/curriculum -> CompanyCurriculumDTO
//   PUT /api/company/{companyId}/curriculum <- CompanyCurriculumDTO, -> CompanyCurriculumDTO
// Níveis e certificações ficam por idioma, porque cada exame pertence a um idioma
// (DELF/DALF é francês, TOEFL é inglês) e a instituição pode ofertar níveis diferentes
// em cada idioma.

export enum Certification {
    TOEFL = 'TOEFL',
    IELTS = 'IELTS',
    TOEIC = 'TOEIC',
    CAMBRIDGE = 'CAMBRIDGE',
    DELE = 'DELE',
    SIELE = 'SIELE',
    DELF = 'DELF',
    DALF = 'DALF',
    TCF = 'TCF',
    GOETHE = 'GOETHE',
    CELI = 'CELI',
    CILS = 'CILS',
    CELPE_BRAS = 'CELPE_BRAS',
    CNAVT = 'CNAVT',
    NT2 = 'NT2'
}

export enum TargetAudience {
    CHILDREN = 'CHILDREN',
    TEENAGERS = 'TEENAGERS',
    ADULTS = 'ADULTS',
    SENIORS = 'SENIORS',
    CORPORATE = 'CORPORATE'
}

export interface CurriculumLanguageDTO {
    language: Language
    levels: LanguageLevel[]
    certifications: Certification[]
}

export interface CompanyCurriculumDTO {
    languages: CurriculumLanguageDTO[]
    targetAudiences: TargetAudience[]
}

export const LanguageDescription: Record<Language, string> = {
    [Language.ENGLISH]: 'Inglês',
    [Language.SPANISH]: 'Espanhol',
    [Language.FRENCH]: 'Francês',
    [Language.GERMAN]: 'Alemão',
    [Language.ITALIAN]: 'Italiano',
    [Language.PORTUGUESE]: 'Português',
    [Language.DUTCH]: 'Holandês',
    [Language.ARABIC]: 'Árabe'
}

export const CertificationDescription: Record<Certification, string> = {
    [Certification.TOEFL]: 'TOEFL',
    [Certification.IELTS]: 'IELTS',
    [Certification.TOEIC]: 'TOEIC',
    [Certification.CAMBRIDGE]: 'Cambridge',
    [Certification.DELE]: 'DELE',
    [Certification.SIELE]: 'SIELE',
    [Certification.DELF]: 'DELF',
    [Certification.DALF]: 'DALF',
    [Certification.TCF]: 'TCF',
    [Certification.GOETHE]: 'Goethe-Zertifikat',
    [Certification.CELI]: 'CELI',
    [Certification.CILS]: 'CILS',
    [Certification.CELPE_BRAS]: 'Celpe-Bras',
    [Certification.CNAVT]: 'CNaVT',
    [Certification.NT2]: 'Staatsexamen NT2'
}

export const CertificationsByLanguage: Record<Language, Certification[]> = {
    [Language.ENGLISH]: [Certification.TOEFL, Certification.IELTS, Certification.TOEIC, Certification.CAMBRIDGE],
    [Language.SPANISH]: [Certification.DELE, Certification.SIELE],
    [Language.FRENCH]: [Certification.DELF, Certification.DALF, Certification.TCF],
    [Language.GERMAN]: [Certification.GOETHE],
    [Language.ITALIAN]: [Certification.CELI, Certification.CILS],
    [Language.PORTUGUESE]: [Certification.CELPE_BRAS],
    [Language.DUTCH]: [Certification.CNAVT, Certification.NT2],
    [Language.ARABIC]: []
}

export interface CertificationLevelRange {
    min: LanguageLevel
    max: LanguageLevel
}

// Mesma faixa do enum Certification do backend, que rejeita uma certificação
// quando nenhum dos níveis ofertados no idioma está dentro dela.
export const CertificationLevelRanges: Record<Certification, CertificationLevelRange> = {
    [Certification.TOEFL]: { min: LanguageLevel.B1, max: LanguageLevel.C2 },
    [Certification.IELTS]: { min: LanguageLevel.B1, max: LanguageLevel.C2 },
    [Certification.TOEIC]: { min: LanguageLevel.B1, max: LanguageLevel.C2 },
    [Certification.CAMBRIDGE]: { min: LanguageLevel.A2, max: LanguageLevel.C2 },
    [Certification.DELE]: { min: LanguageLevel.A1, max: LanguageLevel.C2 },
    [Certification.SIELE]: { min: LanguageLevel.A1, max: LanguageLevel.C1 },
    [Certification.DELF]: { min: LanguageLevel.A1, max: LanguageLevel.B2 },
    [Certification.DALF]: { min: LanguageLevel.C1, max: LanguageLevel.C2 },
    [Certification.TCF]: { min: LanguageLevel.A1, max: LanguageLevel.C2 },
    [Certification.GOETHE]: { min: LanguageLevel.A1, max: LanguageLevel.C2 },
    [Certification.CELI]: { min: LanguageLevel.A1, max: LanguageLevel.C2 },
    [Certification.CILS]: { min: LanguageLevel.A1, max: LanguageLevel.C2 },
    [Certification.CELPE_BRAS]: { min: LanguageLevel.B1, max: LanguageLevel.C2 },
    [Certification.CNAVT]: { min: LanguageLevel.A2, max: LanguageLevel.C1 },
    [Certification.NT2]: { min: LanguageLevel.B1, max: LanguageLevel.B2 }
}

const LEVEL_ORDER: LanguageLevel[] = Object.values(LanguageLevel)

export function certificationCoversAnyLevel(certification: Certification, levels: LanguageLevel[]): boolean {
    const { min, max } = CertificationLevelRanges[certification]
    const minIndex = LEVEL_ORDER.indexOf(min)
    const maxIndex = LEVEL_ORDER.indexOf(max)

    return levels.some(level => {
        const index = LEVEL_ORDER.indexOf(level)
        return index >= minIndex && index <= maxIndex
    })
}

export const TargetAudienceDescription: Record<TargetAudience, string> = {
    [TargetAudience.CHILDREN]: 'Crianças',
    [TargetAudience.TEENAGERS]: 'Adolescentes',
    [TargetAudience.ADULTS]: 'Adultos',
    [TargetAudience.SENIORS]: 'Terceira idade',
    [TargetAudience.CORPORATE]: 'Corporativo'
}
