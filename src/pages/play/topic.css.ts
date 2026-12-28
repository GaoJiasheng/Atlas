/**
 * `/play/topic.css`: what a topic page wears inside the iPad app (src/play/topic.css) with the app's colour tokens in
 * front. A file of its own under `/play/`, so the website neither links it nor ships it (scripts/audio/stage.ts).
 */
import type { APIRoute } from 'astro';
import tokens from '../../theme/play-tokens.css?raw';
import css from '../../play/topic.css?raw';

export const GET: APIRoute = () => new Response(tokens + css, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
