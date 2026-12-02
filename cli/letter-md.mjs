#!/usr/bin/env node
// Entry point for `npx letter-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/letter-md/scripts/letter-md.mjs';

main();
