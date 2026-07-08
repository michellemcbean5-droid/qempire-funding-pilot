# Contributing to Q-Empire FundingPilot

Thank you for your interest in contributing to FundingPilot! This document provides guidelines for contributing to the project.

---

## Development Workflow

1. **Fork** the repository
2. **Create a branch** (`git checkout -b feature/your-feature-name`)
3. **Make your changes**
4. **Run checks**: `pnpm check && pnpm test`
5. **Format code**: `pnpm format`
6. **Commit** with a clear message
7. **Push** and open a Pull Request

---

## Code Standards

### TypeScript
- Enable strict mode (already configured)
- Prefer explicit types over `any`
- Use path aliases (`@/`, `@shared/`) for imports

### Testing
- Co-locate tests with source code (`*.test.ts` next to the module)
- Mock external dependencies (DB, LLM, S3) in unit tests
- Ensure all new features have test coverage

### Commits
Follow conventional commit format:
```
feat: add bulk application scheduler
fix: resolve OAuth redirect loop
docs: update deployment guide
refactor: simplify funding router
test: add integration tests for outreach
```

---

## Pull Request Process

1. Update documentation if your change affects behavior
2. Ensure CI passes (lint, typecheck, tests, build)
3. Request review from a maintainer
4. Address feedback promptly

---

## Reporting Issues

When reporting bugs, include:
- Steps to reproduce
- Expected vs actual behavior
- Environment (Node version, OS, browser)
- Relevant logs or error messages

---

## Code of Conduct

This project adheres to a standard code of conduct:
- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Respect differing viewpoints

---

*By contributing, you agree that your contributions will be licensed under the MIT License.*
