// Shared constants and enums for Concerto Manager Lite

const MEMBER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

const CONCERT_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ARCHIVED: 'archived',
};

const CONCERT_ROLE = {
  REGULAR: 'regular',
  GUEST: 'guest',
  SOLOIST: 'soloist',
};

const TAG_LAYER = {
  SCOPE: 'scope',
  GROUP: 'group',
};

const SPACE_TYPE = {
  STAGE_ONLY: 'stage_only',
  STAGE_WITH_PIT: 'stage_with_pit',
  PIT_ONLY: 'pit_only',
  CUSTOM: 'custom',
};

const ENTRANCE_TYPE = {
  LEFT: 'left',
  RIGHT: 'right',
  PIT_CHANNEL: 'pit_channel',
  BACKSTAGE: 'backstage',
};

const SESSION_TYPE = {
  SECTIONAL: 'sectional',
  TUTTI: 'tutti',
  DRESS: 'dress',
  PERFORMANCE: 'performance',
};

const ATTENDANCE_STATUS = {
  PRESENT: 'present',
  ABSENT: 'absent',
  EXCUSED: 'excused',
};

const MUSICIAN_STATUS = {
  ON_STAGE: 'on_stage',
  OFFSTAGE_STANDBY: 'offstage_standby',
  TRANSITIONING: 'transitioning',
  NOT_REQUIRED: 'not_required',
};

const TRANSITION_EVENT_TYPE = {
  MOVE: 'move',
  EXIT: 'exit',
  ENTER: 'enter',
  COSTUME_CHANGE: 'costume_change',
  TUNE: 'tune',
};

const HALF = {
  FIRST: 1,
  SECOND: 2,
};

const EXPORT_TYPE = {
  L1: 'L1',
  L2: 'L2',
  L3: 'L3',
};

module.exports = {
  MEMBER_STATUS,
  CONCERT_STATUS,
  CONCERT_ROLE,
  TAG_LAYER,
  SPACE_TYPE,
  ENTRANCE_TYPE,
  SESSION_TYPE,
  ATTENDANCE_STATUS,
  MUSICIAN_STATUS,
  TRANSITION_EVENT_TYPE,
  HALF,
  EXPORT_TYPE,
};
