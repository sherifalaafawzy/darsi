import { address, empty, join, kindOf, PLANS, reply, visit } from "../../src/labs/apps/subnet/model";

const home = PLANS[0];

describe("Inside your home network", () => {
  it("DHCP lends .100, .101 and .102 to the TV, the laptop and Ziad's phone in the order they join", () => {
    let n = empty();
    for (const d of ["tv", "laptop", "ziad"]) n = join(n, d);
    expect(["tv", "laptop", "ziad"].map((d) => address(home, n, d))).toEqual(["192.168.1.100", "192.168.1.101", "192.168.1.102"]);
    expect(address(home, n, "tablet")).toBeNull();
    expect(home.gateway).toBe("192.168.1.1");
  });

  it("NAT writes one row per device with tickets 62001 and 62002 under one public address, and a reply on 62002 lands on Ziad's phone", () => {
    let n = empty();
    for (const d of ["tv", "laptop", "ziad"]) n = join(n, d);
    n = visit(visit(n, "laptop"), "ziad");
    expect(n.rows).toEqual([{ device: "laptop", ticket: 62001 }, { device: "ziad", ticket: 62002 }]);
    expect(home.pub).toBe("203.0.113.50");
    expect(reply(n, 62002)).toBe("ziad");
    expect(address(home, n, reply(n, 62002)!)).toBe("192.168.1.102");
    expect(reply(n, 62999)).toBeNull();
  });

  it("a device that has not joined cannot visit, and visiting twice does not add a row", () => {
    expect(visit(empty(), "laptop").rows).toHaveLength(0);
    const n = visit(join(empty(), "laptop"), "laptop");
    expect(visit(n, "laptop").rows).toHaveLength(1);
  });

  it("tells private, mobile-shared, self-assigned and public addresses apart", () => {
    expect(kindOf("192.168.1.102")).toBe("private");
    expect(kindOf("10.4.0.2")).toBe("private");
    expect(kindOf("172.16.0.1")).toBe("private");
    expect(kindOf("172.32.0.1")).toBe("public");
    expect(kindOf("100.72.15.9")).toBe("shared");
    expect(kindOf("100.128.0.1")).toBe("public");
    expect(kindOf("169.254.12.7")).toBe("linklocal");
    expect(kindOf("203.0.113.50")).toBe("public");
  });
});
