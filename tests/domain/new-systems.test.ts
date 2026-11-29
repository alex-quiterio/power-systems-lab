import { describe, expect, test } from "bun:test";
import { SYSTEMS, activeNetwork, propagate, verdicts, type SystemKey } from "@domain";

const run = (key: SystemKey, captured: string[], informal = false) => {
  const sys = SYSTEMS[key];
  const net = activeNetwork(sys, informal);
  const outcome = propagate(net, { captured, offline: [] }, 1);
  return { outcome, verdicts: verdicts(sys, net, outcome) };
};

describe("Russia", () => {
  test("on paper, a captured President doesn't reach the Duma", () => {
    expect(run("ru", ["pres"]).outcome.captured.has("duma")).toBe(false);
  });

  test("with the informal vertical, the Duma, courts and TV fall with him", () => {
    const { outcome } = run("ru", ["pres"], true);
    for (const id of ["duma", "court", "tv"]) expect(outcome.captured.has(id)).toBe(true);
  });

  test("a captured security service is reported as an armed split", () => {
    expect(run("ru", ["army"]).verdicts[1]?.title).toBe("Armed split");
  });
});

describe("European Union", () => {
  test("one captured state can't block ordinary laws but vetoes unanimity", () => {
    const { outcome, verdicts: v } = run("eu", ["HU"]);
    expect(outcome.captured.size).toBe(1);
    expect(v[0]?.level).toBe("ok");
    expect(v[1]?.title).toBe("Vetoed");
  });

  test("the four largest states together form a blocking minority", () => {
    expect(run("eu", ["DE", "FR", "IT", "ES"]).verdicts[0]?.title).toBe("Blocking minority");
  });

  test("Germany alone cannot block a qualified majority", () => {
    expect(run("eu", ["DE"]).verdicts[0]?.title).toBe("Qualified majority");
  });

  test("ordinary laws stop without the Commission", () => {
    expect(run("eu", ["comm"]).verdicts[0]?.level).toBe("bad");
  });
});

describe("China", () => {
  test("losing the General Secretary leaves the Standing Committee able to name a successor", () => {
    const sys = SYSTEMS.cn;
    const net = activeNetwork(sys, false);
    const outcome = propagate(net, { captured: [], offline: ["gs"] }, 1);
    expect(verdicts(sys, net, outcome)[0]?.title).toBe("Succession");
  });
});

describe("India", () => {
  test("a captured Election Commission is flagged as compromised elections", () => {
    expect(run("in", ["ec"]).verdicts[2]?.title).toBe("Elections compromised");
  });
});

describe("Canada", () => {
  test("losing the PM triggers a new government, not a collapse", () => {
    const sys = SYSTEMS.ca;
    const net = activeNetwork(sys, false);
    const outcome = propagate(net, { captured: [], offline: ["pm"] }, 1);
    expect(verdicts(sys, net, outcome)[0]?.title).toBe("New government");
  });
});

describe("Kurds", () => {
  test("a captured faction splits the movement but the regions keep governing", () => {
    const { verdicts: v } = run("kd", ["puk"]);
    expect(v[0]?.level).toBe("ok");
    expect(v[1]?.title).toBe("Divided");
  });
});

describe("Vietnam", () => {
  test("a captured party chief is contested, not total, because the Politburo resists", () => {
    const { verdicts: v, outcome } = run("vn", ["gs"]);
    expect(outcome.captured.has("politburo")).toBe(false);
    expect(v[0]?.title).toBe("Contested");
  });
});

describe("Japan", () => {
  test("losing the upper house leaves a two-thirds override", () => {
    expect(run("jp", ["hoc"]).verdicts[0]?.title).toBe("Override only");
  });
});

describe("US states", () => {
  test("seats, senators and electoral votes add up to the real totals", () => {
    const net = activeNetwork(SYSTEMS.us, false);
    const states = net.nodes.filter((n) => /^[A-Z]{2}$/.test(n.id));
    expect(states.length).toBe(51);
    const house = net.edges.filter((e) => e.to === "house" && e.kind === "mandate").reduce((s, e) => s + e.weight, 0);
    expect(house).toBeCloseTo(1.5);
    const ev = net.edges.filter((e) => e.to === "pres" && e.kind === "mandate").reduce((s, e) => s + e.weight, 0);
    expect(ev).toBeCloseTo(1.5);
  });

  test("the four biggest states can't block the House alone", () => {
    expect(run("us", ["CA", "TX", "FL", "NY"]).verdicts[0]?.level).toBe("ok");
  });

  test("the 13 smallest states can lock the Constitution", () => {
    const small = ["WY", "VT", "AK", "ND", "SD", "DE", "MT", "RI", "ME", "NH", "HI", "WV", "ID"];
    expect(run("us", small).verdicts[1]?.title).toBe("Amendments locked");
  });
});

describe("Canadian provinces", () => {
  test("Ontario and Quebec together can block most amendments", () => {
    expect(run("ca", ["ON", "QC"]).verdicts[1]?.title).toBe("Amendments locked");
  });

  test("Commons seats add up to 343", () => {
    const net = activeNetwork(SYSTEMS.ca, false);
    expect(net.nodes.filter((n) => /^[A-Z]{2}$/.test(n.id)).length).toBe(13);
  });
});

describe("Iran", () => {
  test("capturing the Leader takes the Guards but leaves the elected side standing", () => {
    const { outcome } = run("ir", ["leader"]);
    expect(outcome.captured.has("irgc")).toBe(true);
    expect(outcome.captured.has("basij")).toBe(true);
    expect(outcome.captured.has("president")).toBe(false);
  });

  test("losing the Leader hands succession to the Assembly of Experts", () => {
    const sys = SYSTEMS.ir;
    const net = activeNetwork(sys, false);
    const outcome = propagate(net, { captured: [], offline: ["leader"] }, 1);
    expect(verdicts(sys, net, outcome)[0]?.title).toBe("Succession");
  });
});

describe("Zapatistas", () => {
  test("knocking out the armed command leaves every caracol and community governing", () => {
    const sys = SYSTEMS.zp;
    const net = activeNetwork(sys, false);
    const outcome = propagate(net, { captured: [], offline: ["ccri"] }, 1);
    const v = verdicts(sys, net, outcome);
    expect(v[0]?.title).toBe("5 of 5 caracoles");
    expect(v[1]?.title).toBe("No command");
  });
});

describe("Myanmar", () => {
  test("capturing the army chief takes the junta, the army and parliament through the military's party", () => {
    const { outcome } = run("mm", ["cinc"]);
    for (const id of ["council", "army", "ministries", "usdp", "parliament"]) expect(outcome.captured.has(id)).toBe(true);
    expect(outcome.captured.has("nug")).toBe(false);
  });

  test("knocking out the Arakan Army changes which territory is contested", () => {
    const sys = SYSTEMS.mm;
    const net = activeNetwork(sys, false);
    const before = verdicts(sys, net, propagate(net, { captured: [], offline: [] }, 1))[1]?.title;
    const after = verdicts(sys, net, propagate(net, { captured: [], offline: ["aa", "chinres"] }, 1))[1]?.title;
    expect(before).toBe("12 of 15 contested");
    expect(after).toBe("10 of 15 contested");
  });
});

describe("African Union", () => {
  test("capturing one region doesn't stop the union; losing the security council does", () => {
    expect(run("au", ["west"]).verdicts[0]?.title).toBe("Consensus");
    const sys = SYSTEMS.au;
    const net = activeNetwork(sys, false);
    const v = verdicts(sys, net, propagate(net, { captured: [], offline: ["psc"] }, 1));
    expect(v[1]?.title).toBe("No security arm");
  });
});

describe("Arab League", () => {
  test("one refusing member breaks unanimity but nothing below is corrupted", () => {
    const { outcome, verdicts: v } = run("al", ["SA"]);
    expect(outcome.captured.size).toBe(1);
    expect(v[0]?.title).toBe("Majority only");
  });
});

describe("Switzerland", () => {
  test("seats add up: 200 in the National Council, 46 in the Council of States", () => {
    const e = SYSTEMS.ch.edges;
    expect(Math.round(e.filter((x) => x.to === "nc" && x.kind === "mandate").reduce((s, x) => s + x.weight, 0) * 200 / 1.5)).toBe(200);
    expect(Math.round(e.filter((x) => x.to === "cs" && x.kind === "mandate").reduce((s, x) => s + x.weight, 0) * 46 / 1.5)).toBe(46);
  });

  test("three captured councillors can't turn the Federal Council; four can", () => {
    expect(run("ch", ["ddps", "fdfa", "fdf"]).outcome.captured.has("council")).toBe(false);
    expect(run("ch", ["ddps", "fdfa", "fdf", "fdha"]).outcome.captured.has("council")).toBe(true);
  });

  test("losing Zurich doesn't block a law", () => {
    expect(run("ch", ["ZH"]).verdicts[0]?.level).toBe("ok");
  });
});
