# AI Usage Log

## How AI Tools Were Used
AI coding assistance was used to accelerate scaffolding and boilerplate across the project:
1. **Project Initialization & Configuration**: Generating the initial `eslint.config.js`, `jest.config.js`, and TypeScript path-alias setup for Expo SDK 58.
2. **API & Storage Layer**: Drafting typed Axios service wrappers (`authApi.ts`, `mealDbApi.ts`) and storage adapters (`secureStorage.ts`, `localStorage.ts`).
3. **UI Components & Screens**: Structuring themed React Native components (`RecipeCard`, `CategoryPills`, `LoginScreen`, `RegisterScreen`, `RecipeDetailsScreen`) using Feather icons and 48 dp touch targets.
4. **Unit Tests**: Writing Jest tests for Zod auth schemas, `recipesSlice` pagination/deduplication, and `favouritesSlice`.

## Cases Where AI Output Was Corrected or Changed
1. **React Compiler `react-hooks/immutability` Error in `AnimatedFavouriteButton.tsx`**:
   - **What happened**: The initial `react-native-reanimated` heart bounce animation assigned `scale.value = withSequence(...)` directly inside `handlePress`. When running `npm run lint`, ESLint (`eslint-config-expo` with React Compiler rules enabled) flagged `react-hooks/immutability: 'scale' cannot be modified`.
   - **Fix**: Updated the shared value update to use Reanimated 4's React-Compiler-safe `.set()` API (`scale.set(withSequence(...))`), resolving the ESLint error while keeping the spring animation intact.
2. **ESLint `import/no-named-as-default-member` in `apiClient.ts` & `require()` in `jest.setup.ts`**:
   - **What happened**: `axios.create` / `axios.isAxiosError` and `require(...)` in `jest.setup.ts` produced ESLint warnings.
   - **Fix**: Switched to named imports (`create`, `isAxiosError`) in `apiClient.ts` and an ES module `import` in `jest.setup.ts` so `npm run lint` passes with zero errors and zero warnings.
3. **Handling TheMealDB's Lack of Native Pagination**:
   - **What happened**: A naive `filter.php?c=<cat>` integration loads all items at once with no pagination.
   - **Fix**: Designed `fetchRawQueueForCategory` + `enrichMealSummariesBatch` in `recipesSlice.ts` so `"All"` mode interleaves multiple categories and each scroll page (`PAGE_SIZE = 10`) fetches full details asynchronously with `Set`-based deduplication and thunk `condition` guards.
