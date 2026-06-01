import {config} from 'dotenv';
config();

// This file is the entrypoint for the Genkit developer UI.
// It is not used in production.
import './flows/extract-app-features';
import './flows/generate-app-prompt';
import './flows/generate-code-example';
import './flows/generate-user-stories';
import './flows/suggest-tech-stack';
import './flows/benchmark-competitors';
import './flows/generate-documentation-plan';
import './flows/generate-architecture-diagram';
import './flows/analyze-performance';
