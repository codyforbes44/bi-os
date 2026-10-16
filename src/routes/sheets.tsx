import { createFileRoute } from '@tanstack/react-router';
import { SheetsScreen } from '@/components/command/sheets';
export const Route=createFileRoute('/sheets')({
 head:()=>({meta:[{title:'Sheets · Cody’s Command Center'},{name:'description',content:'Open, edit and save Excel and CSV spreadsheets in Cody Forbes’ command center.'},{property:'og:title',content:'Sheets · Cody’s Command Center'},{property:'og:description',content:'Spreadsheet viewer and editor for Excel and CSV files stored in the command center Drive.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:SheetsScreen
});
