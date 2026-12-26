import type { Application, AuditEvent, DeclineNotice, NewApplication, Role } from '@lop/domain-core';

/** Surface-portable application projection (omits unrendered fields; Application satisfies it structurally). */
export type ObservedApplication = Omit<Application, 'applicant' | 'decidedAt'>;

/** Minimal application identifier returned by queue listings and command outcomes. */
export type ApplicationSummary = Pick<Application, 'id'>;

/**
 * What a surface must provide. The domain-core surface calls the engine in-process;
 * the API surface calls the Node service over HTTP. Tasks and questions depend only on this.
 * `user` undefined means nobody is signed in.
 */
export interface WorkbenchBackend {
    readonly surface: string;
    submit(user: string | undefined, input: NewApplication): Promise<ApplicationSummary>;
    approve(user: string | undefined, id: string): Promise<ApplicationSummary>;
    decline(user: string | undefined, id: string, reason: string): Promise<ApplicationSummary>;
    withdraw(user: string | undefined, id: string): Promise<ApplicationSummary>;
    requestHumanReview(user: string | undefined, id: string): Promise<ApplicationSummary>;
    get(user: string | undefined, id: string): Promise<ObservedApplication>;
    list(user: string | undefined): Promise<ApplicationSummary[]>;
    auditTrail(user: string | undefined, id: string): Promise<AuditEvent[]>;
    declineNotice(user: string | undefined, id: string): Promise<DeclineNotice>;
}

/** Arranging state: clock, staff, credit reference fixtures (spec §11). */
export interface TestControlBackend {
    setClock(instant: string): Promise<void>;
    setStaff(entries: { username: string; role: Role }[]): Promise<void>;
    changeRole(username: string, role: Role): Promise<void>;
    setCreditScore(applicantRef: string, score: number): Promise<void>;
}

/** A command the system under test refused, with its spec §7.2 / §4.3 code. */
export class Refusal extends Error {
    constructor(public readonly code: string) {
        super(`Refused: ${code}`);
        this.name = 'Refusal';
    }
}
