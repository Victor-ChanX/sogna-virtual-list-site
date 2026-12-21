/**
 * Facts about the installed library, read from the npm package itself so the
 * site can never describe a different version than the one it runs.
 *
 * The package's `exports` map does not expose these files, so they are
 * imported by path.
 */
import pkg from "../../node_modules/sogna-virtual-list/package.json";

export const LIBRARY_VERSION: string = pkg.version;
