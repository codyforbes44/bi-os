import { createFileRoute } from '@tanstack/react-router';
import { SheetsScreen } from '@/components/command/sheets';
export const Route=createFileRoute('/sheets')({
 head:()=>({meta:[{ property: 'og:image', content: 'https://os.3bi.io/og-sheets.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-sheets.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Sheets — 3BI OS workspace' }, {title:'Sheets · 3ʙɪ OS'},{name:'description',content:'Open, edit and save Excel and CSV spreadsheets in your 3ʙɪ OS workspace.'},{property:'og:title',content:'Sheets · 3ʙɪ OS'},{property:'og:description',content:'Spreadsheet viewer and editor for Excel and CSV files stored in the command center Drive.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SheetsScreen
});
