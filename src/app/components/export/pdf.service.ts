import pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

// Setup fonts
(pdfMake as any).vfs =
    (pdfFonts as any).pdfMake?.vfs ||
    (pdfFonts as any).default?.pdfMake?.vfs ||
    (pdfFonts as any).default?.vfs;


// #region 1) --> GENERATE PDF
    export const generatePDF_simple = (
        data: any[],
        title: string,
        columns: { key: string; label: string }[],

        orientation?: 'portrait' | 'landscape',
        paperFormat?: 'A4' | 'A3'
    ) => {

        const headerRow = [
            'NO.',
            ...columns.map(col => col.label.toUpperCase())
        ];

        const tableData = (data || []).map((item, index) => [
            { text: `${index + 1}`, alignment: 'center' },

            ...columns.map(col => ({
                text: `${item[col.key] ?? '-'}`.toUpperCase(),
                alignment: 'center'
            }))
        ]);

        const dd: any = {
            pageSize: paperFormat || 'A4',
            pageOrientation: orientation || 'portrait',
            pageMargins: [40, 50, 40, 40],

            content: [
                {
                    text: title,
                    bold: true,
                    fontSize: 14,
                    alignment: 'center',
                    decoration: 'underline',
                    margin: [0, 0, 0, 20]
                },

                {
                    layout: {
                        defaultBorder: true,
                        fillColor: () => 'white',
                        paddingTop: () => 5,
                        paddingBottom: () => 5
                    },

                    table: {
                        headerRows: 1,
                        widths: [
                            'auto',
                            ...columns.map(() => '*')
                        ],

                        body: [
                            headerRow.map(text => ({
                                text,
                                bold: true,
                                fontSize: 9,
                                color: '#FFFFFF',
                                fillColor: '#1E3A8A', // Header cell background
                                alignment: 'center',
                                margin: [0, 3, 0, 3]
                            })),

                            ...tableData.map(row =>
                                row.map((cell: any) => ({
                                    ...cell,
                                    fontSize: 9
                                }))
                            )
                        ]
                    }
                }
            ]
        };

    
        pdfMake.createPdf(dd).download(`${title}.pdf`);
    };

// #endregion


// #region 2) --> GENERATE CERTIFICATE PDF (single page, fixed A4 portrait)
    export interface CertificatePDFData {
        name: string;
        courseTitle: string;
        completedDate: string;
        certificateNo: string;
        company?: string;
        programName?: string;
        directorName?: string;
        directorTitle?: string;
        directorDept?: string;
        footerText?: string;
    }

    export const generatePDF_certificate = (data: CertificatePDFData) => {
        const {
            name,
            courseTitle,
            completedDate,
            certificateNo,
            company = '',
            programName = 'Professional Training Program',
            directorName = 'John Smith',
            directorTitle = 'Training Director',
            directorDept = 'Learning & Development',
            footerText = 'This certificate verifies that the above-named individual has successfully completed all course requirements and demonstrated proficiency in the subject matter.'
        } = data;

        // ---------- Page (fixed A4 portrait, in points) ----------
        const W = 595.28;
        const H = 841.89;
        const CX = W / 2;

        // ---------- Colors (Tailwind) ----------
        const C = {
            orange500: '#F97316',
            orange400: '#FB923C',
            orange300: '#FDBA74',
            blue900: '#1E3A8A',
            blue800: '#1E40AF',
            blue400: '#60A5FA',
            slate950: '#020617',
            slate900: '#0F172A',
            slate800: '#1E293B',
            slate700: '#334155',
            slate400: '#94A3B8',
            gray200: '#E5E7EB',
            gray300: '#D1D5DB'
        };

        const M = 10;
        const CW = W - M * 2;
        const CH = H - M * 2;
        const R = 16;
        const HEADER_H = 150;
        const FOOTER_H = 56;                       // was 46 (room for larger footer text)
        const BODY_Y = M + HEADER_H;
        const FOOTER_Y = M + CH - FOOTER_H;
        const BODY_H = FOOTER_Y - BODY_Y;

        // Font sizes (larger)
        const nameFont = name.length > 26 ? 26 : name.length > 18 ? 32 : 40;
        const courseFont = courseTitle.length > 60 ? 18 : courseTitle.length > 40 ? 22 : 27;
        const sigNameFont = (s: string) => (s.length > 22 ? 15 : s.length > 16 ? 18 : 21);

        // Vertical positions (tightened)
        const yCertify = BODY_Y + 48;
        const yName = BODY_Y + 74;
        const yUnderline = yName + nameFont * 1.2 + 8;
        const yCompleted = yUnderline + 22;
        const yCourse = yCompleted + 28;
        const yCards = BODY_Y + 242;
        const cardW = 225;
        const cardH = 84;                          // was 64
        const cardGap = 16;
        const ySepLine = yCards + cardH + 50;      // was +86 gap, now 30
        const ySigName = ySepLine + 20;
        const ySigLine = ySigName + 40;
        const sealCY = ySigLine + 100;
        const sigOffset = 125;
        const sigW = 220;

        const underlineW = Math.min(Math.max(name.length * nameFont * 0.55 + 60, 200), 440);
        const card1X = CX - cardW - cardGap / 2;
        const card2X = CX + cardGap / 2;

        // ---------- Icons (Lucide paths) ----------
        const awardPaths = `
            <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/>
            <circle cx="12" cy="8" r="6"/>`;
        const calendarPaths = `
            <path d="M8 2v4"/><path d="M16 2v4"/>
            <rect width="18" height="18" x="3" y="4" rx="2"/>
            <path d="M3 10h18"/>`;

        const icon = (paths: string, x: number, y: number, size: number, color: string, sw = 2, opacity = 1) => `
            <g transform="translate(${x},${y}) scale(${size / 24})" fill="none" stroke="${color}"
            stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}">
                ${paths}
            </g>`;

        // ---------- Dot patterns ----------
        const dots = (x0: number, y0: number, w: number, h: number, gap: number, r: number, color: string, op: number) => {
            let s = '';
            for (let x = x0 + gap / 2; x < x0 + w; x += gap) {
                for (let y = y0 + gap / 2; y < y0 + h; y += gap) {
                    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
                }
            }
            return `<g fill="${color}" opacity="${op}">${s}</g>`;
        };

        // ---------- Clipped header / footer shapes ----------
        const headerPath = `M${M},${M + HEADER_H} V${M + R} A${R},${R} 0 0 1 ${M + R},${M} H${M + CW - R} A${R},${R} 0 0 1 ${M + CW},${M + R} V${M + HEADER_H} Z`;
        const footerPath = `M${M},${FOOTER_Y} H${M + CW} V${M + CH - R} A${R},${R} 0 0 1 ${M + CW - R},${M + CH} H${M + R} A${R},${R} 0 0 1 ${M},${M + CH - R} Z`;

        // ---------- ONE SVG for the whole background ----------
        const backgroundSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
            <defs>
                <linearGradient id="hdr" gradientUnits="userSpaceOnUse" x1="${M}" y1="${M}" x2="${M + CW}" y2="${M + HEADER_H}">
                    <stop offset="0" stop-color="${C.blue800}"/>
                    <stop offset="0.45" stop-color="${C.blue900}"/>
                    <stop offset="1" stop-color="${C.slate950}"/>
                </linearGradient>

                <linearGradient id="body" gradientUnits="userSpaceOnUse" x1="${M}" y1="${BODY_Y}" x2="${M + CW}" y2="${FOOTER_Y}">
                    <stop offset="0" stop-color="#FFF1E3"/>
                    <stop offset="0.5" stop-color="#FFFFFF"/>
                    <stop offset="1" stop-color="#EAF2FF"/>
                </linearGradient>

                <radialGradient id="glowOrange" gradientUnits="userSpaceOnUse" cx="${M + CW - 30}" cy="${M + 10}" r="150">
                    <stop offset="0" stop-color="${C.orange500}" stop-opacity="0.38"/>
                    <stop offset="1" stop-color="${C.orange500}" stop-opacity="0"/>
                </radialGradient>
                <radialGradient id="glowBlue" gradientUnits="userSpaceOnUse" cx="${M + 30}" cy="${M + HEADER_H}" r="150">
                    <stop offset="0" stop-color="${C.blue400}" stop-opacity="0.30"/>
                    <stop offset="1" stop-color="${C.blue400}" stop-opacity="0"/>
                </radialGradient>

                <radialGradient id="bodyGlowOrange" gradientUnits="userSpaceOnUse" cx="${M + 20}" cy="${BODY_Y + 30}" r="230">
                    <stop offset="0" stop-color="#FDBA74" stop-opacity="0.45"/>
                    <stop offset="1" stop-color="#FDBA74" stop-opacity="0"/>
                </radialGradient>
                <radialGradient id="bodyGlowBlue" gradientUnits="userSpaceOnUse" cx="${M + CW - 20}" cy="${FOOTER_Y - 20}" r="270">
                    <stop offset="0" stop-color="#60A5FA" stop-opacity="0.35"/>
                    <stop offset="1" stop-color="#60A5FA" stop-opacity="0"/>
                </radialGradient>

                <linearGradient id="seal" gradientUnits="userSpaceOnUse" x1="${CX - 36}" y1="${sealCY - 36}" x2="${CX + 36}" y2="${sealCY + 36}">
                    <stop offset="0" stop-color="${C.blue800}"/>
                    <stop offset="1" stop-color="${C.orange500}"/>
                </linearGradient>

                <clipPath id="clipHeader"><path d="${headerPath}"/></clipPath>
                <clipPath id="clipBody"><rect x="${M}" y="${BODY_Y}" width="${CW}" height="${BODY_H}"/></clipPath>
            </defs>

            <!-- Card base -->
            <rect x="${M}" y="${M}" width="${CW}" height="${CH}" rx="${R}" fill="#FFFFFF"/>

            <!-- Header -->
            <path d="${headerPath}" fill="url(#hdr)"/>
            <g clip-path="url(#clipHeader)">
                ${dots(M, M, CW, HEADER_H, 16, 0.6, '#FFFFFF', 0.12)}
                <rect x="${M}" y="${M}" width="${CW}" height="${HEADER_H}" fill="url(#glowOrange)"/>
                <rect x="${M}" y="${M}" width="${CW}" height="${HEADER_H}" fill="url(#glowBlue)"/>
            </g>

            <!-- Body -->
            <rect x="${M}" y="${BODY_Y}" width="${CW}" height="${BODY_H}" fill="url(#body)"/>
            <g clip-path="url(#clipBody)">
                ${dots(M, BODY_Y, CW, BODY_H, 20, 0.7, C.blue900, 0.13)}
                <rect x="${M}" y="${BODY_Y}" width="${CW}" height="${BODY_H}" fill="url(#bodyGlowOrange)"/>
                <rect x="${M}" y="${BODY_Y}" width="${CW}" height="${BODY_H}" fill="url(#bodyGlowBlue)"/>
                ${icon(awardPaths, CX - 190, BODY_Y + BODY_H / 2 - 190, 380, C.blue900, 0.5, 0.06)}
            </g>

            <!-- Double inner frame -->
            <rect x="${M + 12}" y="${BODY_Y + 12}" width="${CW - 24}" height="${BODY_H - 24}" rx="12"
                fill="none" stroke="${C.orange300}" stroke-width="0.9" opacity="0.8"/>
            <rect x="${M + 20}" y="${BODY_Y + 20}" width="${CW - 40}" height="${BODY_H - 40}" rx="8"
                fill="none" stroke="${C.blue900}" stroke-width="0.6" opacity="0.15"/>

            <!-- Footer -->
            <path d="${footerPath}" fill="${C.gray200}"/>
            <line x1="${M}" y1="${FOOTER_Y}" x2="${M + CW}" y2="${FOOTER_Y}" stroke="${C.gray300}" stroke-width="1.5"/>

            <!-- Header icon -->
            ${icon(awardPaths, CX - 20, M + 26, 40, C.orange400, 2)}

            <!-- Name underline -->
            <line x1="${CX - underlineW / 2}" y1="${yUnderline}" x2="${CX + underlineW / 2}" y2="${yUnderline}"
                stroke="${C.orange500}" stroke-width="3"/>

            <!-- Detail cards -->
            <rect x="${card1X}" y="${yCards}" width="${cardW}" height="${cardH}" rx="10"
                fill="#FFFFFF" fill-opacity="0.92" stroke="${C.slate400}" stroke-width="1"/>
            <rect x="${card2X}" y="${yCards}" width="${cardW}" height="${cardH}" rx="10"
                fill="#FFFFFF" fill-opacity="0.92" stroke="${C.slate400}" stroke-width="1"/>
            ${icon(calendarPaths, card1X + cardW / 2 - 11, yCards + 12, 22, C.blue800, 2)}
            ${icon(awardPaths, card2X + cardW / 2 - 11, yCards + 12, 22, '#EA580C', 2)}

            <!-- Separator + signature lines -->
            <line x1="${CX - 245}" y1="${ySepLine}" x2="${CX + 245}" y2="${ySepLine}" stroke="${C.slate400}" stroke-width="1.2"/>
            <line x1="${CX - sigOffset - 85}" y1="${ySigLine}" x2="${CX - sigOffset + 85}" y2="${ySigLine}" stroke="${C.slate900}" stroke-width="1.2"/>
            <line x1="${CX + sigOffset - 85}" y1="${ySigLine}" x2="${CX + sigOffset + 85}" y2="${ySigLine}" stroke="${C.slate900}" stroke-width="1.2"/>

            <!-- Seal -->
            <circle cx="${CX}" cy="${sealCY}" r="46" fill="#FED7AA" fill-opacity="0.55"/>
            <circle cx="${CX}" cy="${sealCY}" r="38" fill="url(#seal)" stroke="${C.orange300}" stroke-width="4"/>
            ${icon(awardPaths, CX - 20, sealCY - 20, 40, '#FFFFFF', 2)}

            <!-- Outer border (on top) -->
            <rect x="${M}" y="${M}" width="${CW}" height="${CH}" rx="${R}" fill="none" stroke="${C.orange500}" stroke-width="2"/>
        </svg>`;

        // ---------- Absolute text helpers (never affect page flow) ----------
        const at = (x: number, y: number, w: number, stack: any[]) => ({
            absolutePosition: { x, y },
            columns: [{ width: w, stack }]
        });

        const centered = (y: number, stack: any[], w = W) => at((W - w) / 2, y, w, stack);

        const detailText = (x: number, label: string, value: string) =>
            at(x, yCards + 42, cardW, [
                { text: label, fontSize: 11, bold: true, color: C.slate700, alignment: 'center' },
                { text: value, fontSize: 15, bold: true, color: C.slate950, alignment: 'center', margin: [0, 4, 0, 0] }
            ]);

        const signatureText = (cx: number, sigName: string, role: string, sub: string) => [
            at(cx - sigW / 2, ySigName, sigW, [
                { text: sigName, italics: true, bold: true, fontSize: sigNameFont(sigName), color: C.slate950, alignment: 'center' }
            ]),
            at(cx - sigW / 2, ySigLine + 6, sigW, [
                { text: role, bold: true, fontSize: 12.5, color: C.slate900, alignment: 'center' },
                { text: sub || ' ', fontSize: 11, color: C.blue800, alignment: 'center', margin: [0, 3, 0, 0] }
            ])
        ];

        const dd: any = {
            pageSize: 'A4',                 // fixed A4
            pageOrientation: 'portrait',    // 595.28 x 841.89 pt
            pageMargins: [0, 0, 0, 0],
            info: { title: `Certificate - ${name}`, subject: courseTitle },

            // Background never paginates
            background: () => [{ svg: backgroundSvg, absolutePosition: { x: 0, y: 0 } }],

            content: [
                // Header text
                centered(M + 76, [
                    { text: 'Certificate of Completion', bold: true, fontSize: 30, color: '#FFFFFF', alignment: 'center' },
                    { text: programName, fontSize: 13, color: '#FFFFFF', alignment: 'center', margin: [0, 6, 0, 0] }
                ]),

                // Body text
                centered(yCertify, [
                    { text: 'This is to certify that', fontSize: 15, color: C.slate800, alignment: 'center' }
                ]),
                centered(yName, [
                    { text: name, bold: true, fontSize: nameFont, color: C.slate950, alignment: 'center' }
                ], W - 100),
                centered(yCompleted, [
                    { text: 'has successfully completed', fontSize: 14, color: C.slate800, alignment: 'center' }
                ]),
                centered(yCourse, [
                    { text: courseTitle, bold: true, fontSize: courseFont, color: C.blue900, alignment: 'center' }
                ], W - 100),

                // Detail cards
                detailText(card1X, 'Date of Completion', completedDate),
                detailText(card2X, 'Certificate ID', certificateNo),

                // Signatures
                ...signatureText(CX - sigOffset, directorName, directorTitle, directorDept),
                ...signatureText(CX + sigOffset, name, 'Learner', company),

                // Footer text
                centered(FOOTER_Y + 14, [
                    { text: footerText, fontSize: 9.5, bold: true, color: C.slate800, alignment: 'center', lineHeight: 1.2 }
                ], W - 100)
            ]
        };

        // const safeName = name.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_');
        // pdfMake.createPdf(dd).download(`Certificate_${safeName || certificateNo}.pdf`);
        pdfMake.createPdf(dd).open();
    };

// #endregion
