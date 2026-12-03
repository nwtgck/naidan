// Worker and runtime facades select the standalone implementation at build time.
export { llamaCppBrowserResources, llamaCppBrowserService } from './index-hosted';
export const TEST_ONLY = {
};
