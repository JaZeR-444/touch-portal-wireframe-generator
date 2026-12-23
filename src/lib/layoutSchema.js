import themesArray from '../../public/data/themes.json';
const VALID_THEME_IDS = new Set(themesArray.map(t => t.id));
const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isFiniteNumber = (value) =>
  typeof value === 'number' && Number.isFinite(value);

const isInteger = (value) =>
  Number.isInteger(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const pushNumberError = (errors, path, rule) => {
  errors.push(`${path} must be ${rule}`);
};

function validateAllowedKeys(value, allowedKeys, path, errors) {
  Object.keys(value).forEach((key) => {
    if (!allowedKeys.includes(key)) {
      errors.push(`${path}.${key} is not supported by the layout schema`);
    }
  });
}

function validateMeta(meta, errors) {
  if (meta === undefined) return;
  if (!isPlainObject(meta)) {
    errors.push('meta must be an object when provided');
    return;
  }

  validateAllowedKeys(meta, ['name', 'description', 'version', 'createdAt', 'phase'], 'meta', errors);

  ['name', 'description', 'version', 'createdAt', 'phase'].forEach((key) => {
    if (meta[key] !== undefined && typeof meta[key] !== 'string') {
      errors.push(`meta.${key} must be a string when provided`);
    }
  });
}

function validatePositiveInteger(value, path, errors) {
  if (!isInteger(value) || value <= 0) {
    pushNumberError(errors, path, 'a positive integer');
  }
}

function validateNonNegativeInteger(value, path, errors) {
  if (!isInteger(value) || value < 0) {
    pushNumberError(errors, path, 'a non-negative integer');
  }
}

function validateNonNegativeNumber(value, path, errors) {
  if (!isFiniteNumber(value) || value < 0) {
    pushNumberError(errors, path, 'a non-negative finite number');
  }
}

function validateConfig(config, errors) {
  if (!isPlainObject(config)) {
    errors.push('config must be an object');
    return false;
  }

  validateAllowedKeys(
    config,
    [
      'width', 'height', 'cols', 'rows', 'margin', 'gap', 'themeId', 'showGridLines', 'snapDivisor', 'bgImage',
      'gridStyle', 'gridLineWidth', 'gridColorOverride', 'exportDPR', 'transparentBg'
    ],
    'config',
    errors
  );

  validatePositiveInteger(config.width, 'config.width', errors);
  validatePositiveInteger(config.height, 'config.height', errors);
  validatePositiveInteger(config.cols, 'config.cols', errors);
  validatePositiveInteger(config.rows, 'config.rows', errors);
  validateNonNegativeNumber(config.margin, 'config.margin', errors);
  validateNonNegativeNumber(config.gap, 'config.gap', errors);

  if (typeof config.themeId !== 'string') {
    errors.push('config.themeId must be a string');
  } else if (!VALID_THEME_IDS.has(config.themeId)) {
    errors.push(`config.themeId must be one of: ${Array.from(VALID_THEME_IDS).join(', ')}`);
  }

  if (typeof config.showGridLines !== 'boolean') {
    errors.push('config.showGridLines must be a boolean');
  }

  if (config.snapDivisor !== undefined) {
    if (![0, 1, 2, 4, 8].includes(config.snapDivisor)) {
      errors.push('config.snapDivisor must be one of: 0 (free), 1, 2, 4, 8');
    }
  }

  if (config.bgImage !== undefined) {
    if (!isPlainObject(config.bgImage)) {
      errors.push('config.bgImage must be an object when provided');
    } else {
      const VALID_FIT = new Set(['cover', 'contain', 'fill']);
      validateAllowedKeys(config.bgImage, ['dataUrl', 'fit'], 'config.bgImage', errors);
      if (typeof config.bgImage.dataUrl !== 'string' || config.bgImage.dataUrl.length === 0) {
        errors.push('config.bgImage.dataUrl must be a non-empty string');
      }
      if (!VALID_FIT.has(config.bgImage.fit)) {
        errors.push('config.bgImage.fit must be one of: cover, contain, fill');
      }
    }
  }

  if (
    isFiniteNumber(config.width) &&
    isFiniteNumber(config.height) &&
    isFiniteNumber(config.margin) &&
    config.margin * 2 >= config.width
  ) {
    errors.push('config.margin must leave usable horizontal canvas space');
  }

  if (
    isFiniteNumber(config.width) &&
    isFiniteNumber(config.cols) &&
    isFiniteNumber(config.margin) &&
    isFiniteNumber(config.gap) &&
    config.cols > 1 &&
    config.margin * 2 + config.gap * (config.cols - 1) >= config.width
  ) {
    errors.push('config.gap and config.margin must leave usable column width');
  }

  if (
    isFiniteNumber(config.height) &&
    isFiniteNumber(config.rows) &&
    isFiniteNumber(config.margin) &&
    isFiniteNumber(config.gap) &&
    config.rows > 1 &&
    config.margin * 2 + config.gap * (config.rows - 1) >= config.height
  ) {
    errors.push('config.gap and config.margin must leave usable row height');
  }

  return errors.length === 0;
}

function validateSections(sections, config, errors) {
  if (!Array.isArray(sections)) {
    errors.push('sections must be an array');
    return;
  }

  const ids = new Set();

  sections.forEach((section, index) => {
    const path = `sections[${index}]`;

    if (!isPlainObject(section)) {
      errors.push(`${path} must be an object`);
      return;
    }

    validateAllowedKeys(
      section,
      [
        'id', 'title', 'col', 'row', 'colSpan', 'rowSpan', 'color', 'icon', 'fillColor', 'cornerRadius', 'scrimOpacity', 'image',
        'fillMode', 'fillColorEnd', 'borderStyle', 'borderWidth', 'borderColor',
        'rxLT', 'rxRT', 'rxLB', 'rxRB', 'bevelCorners', 'innerBorder', 'offsetFrame', 'borderEdges',
        'shadowMode', 'shadowColor', 'shadowDepth', 'shadowAngle',
        'accentPosition', 'accentHeight', 'accentMode', 'accentCaps',
        'fontFamily', 'titleSize', 'titleWeight', 'letterSpacing', 'titleAlignment', 'titleCase', 'titleOpacity',
        'subtitle', 'subtitleOpacity', 'blinkingCursor',
        'iconSize', 'iconBg', 'iconBgOpacity', 'iconColor', 'iconStrokeWidth', 'iconAlignment',
        'showCornerTicks', 'showCrosshairs', 'showCoordinates', 'showSize'
      ],
      path,
      errors
    );

    if (!isNonEmptyString(section.id)) {
      errors.push(`${path}.id must be a non-empty string`);
    } else if (ids.has(section.id)) {
      errors.push(`${path}.id must be unique; duplicate id "${section.id}" found`);
    } else {
      ids.add(section.id);
    }

    if (!isNonEmptyString(section.title)) {
      errors.push(`${path}.title must be a non-empty string`);
    }

    validateNonNegativeNumber(section.col, `${path}.col`, errors);
    validateNonNegativeNumber(section.row, `${path}.row`, errors);
    validateNonNegativeNumber(section.colSpan, `${path}.colSpan`, errors);
    validateNonNegativeNumber(section.rowSpan, `${path}.rowSpan`, errors);

    if (section.color !== null && !isNonEmptyString(section.color)) {
      errors.push(`${path}.color must be a hex color string or null`);
    } else if (typeof section.color === 'string' && !HEX_COLOR_PATTERN.test(section.color)) {
      errors.push(`${path}.color must be a hex color like #8b5cf6`);
    }

    if (section.icon !== undefined && section.icon !== null && typeof section.icon !== 'string') {
      errors.push(`${path}.icon must be a string or null`);
    }

    if (section.fillColor !== undefined && section.fillColor !== null) {
      if (typeof section.fillColor !== 'string' || !HEX_COLOR_PATTERN.test(section.fillColor)) {
        errors.push(`${path}.fillColor must be a hex color string or null`);
      }
    }

    if (section.cornerRadius !== undefined) {
      if (!isFiniteNumber(section.cornerRadius) || section.cornerRadius < 0) {
        errors.push(`${path}.cornerRadius must be a non-negative number`);
      }
    }

    if (section.scrimOpacity !== undefined) {
      if (!isFiniteNumber(section.scrimOpacity) || section.scrimOpacity < 0 || section.scrimOpacity > 1) {
        errors.push(`${path}.scrimOpacity must be a number between 0 and 1`);
      }
    }

    if (section.image !== undefined) {
      if (!isPlainObject(section.image)) {
        errors.push(`${path}.image must be an object when provided`);
      } else {
        const VALID_FIT = new Set(['cover', 'contain', 'fill']);
        validateAllowedKeys(section.image, ['dataUrl', 'fit'], `${path}.image`, errors);
        if (typeof section.image.dataUrl !== 'string' || section.image.dataUrl.length === 0) {
          errors.push(`${path}.image.dataUrl must be a non-empty string`);
        }
        if (!VALID_FIT.has(section.image.fit)) {
          errors.push(`${path}.image.fit must be one of: cover, contain, fill`);
        }
      }
    }

    if (isPlainObject(config)) {
      if (
        isInteger(section.col) &&
        isInteger(section.colSpan) &&
        isInteger(config.cols) &&
        section.col >= 0 &&
        section.colSpan > 0 &&
        section.col + section.colSpan > config.cols
      ) {
        errors.push(`${path} exceeds the configured column count`);
      }

      if (
        isInteger(section.row) &&
        isInteger(section.rowSpan) &&
        isInteger(config.rows) &&
        section.row >= 0 &&
        section.rowSpan > 0 &&
        section.row + section.rowSpan > config.rows
      ) {
        errors.push(`${path} exceeds the configured row count`);
      }
    }
  });
}

/**
 * Validates a parsed JSON layout object without mutating or normalizing it.
 * @param {unknown} data - The parsed JSON data to validate.
 * @returns {{valid: boolean, errors: string[]}}
 */
export function validateLayoutSchema(data) {
  const errors = [];

  if (!isPlainObject(data)) {
    return { valid: false, errors: ['Layout file must contain a JSON object'] };
  }

  validateAllowedKeys(data, ['meta', 'config', 'sections'], 'layout', errors);
  validateMeta(data.meta, errors);
  validateConfig(data.config, errors);
  validateSections(data.sections, data.config, errors);

  return {
    valid: errors.length === 0,
    errors
  };
}
