import OpenAI from 'openai';
import {createClient} from '@supabase/supabase-js';
/** OpenAI config */
export default new OpenAI({
    baseURL: "http://localhost:11434/v1",
    apiKey: process.env.OPENAI_API_KEY || "ollama",
    dangerouslyAllowBrowser: true

});

/** Supabase config */
const privateKey = process.env.SUPABASE_API_KEY;
if (!privateKey) throw new Error(`Expected env var SUPABASE_API_KEY`);
const url = process.env.SUPABASE_URL;
if (!url) throw new Error(`Expected env var SUPABASE_URL`);

export const supabase = createClient(url, privateKey);