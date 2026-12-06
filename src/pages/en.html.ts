import type { APIRoute } from 'astro';
import { languagePaths } from '../paths';

export const GET: APIRoute = ({ redirect }) => redirect(languagePaths.en, 301);
