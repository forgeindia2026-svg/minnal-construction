package com.construction.cms.inventory.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.inventory.dto.InventoryDtos.*;
import com.construction.cms.inventory.entity.InventoryBalance;
import com.construction.cms.inventory.entity.Material;
import com.construction.cms.inventory.entity.StockTransaction;
import com.construction.cms.inventory.repository.InventoryBalanceRepository;
import com.construction.cms.inventory.repository.MaterialRepository;
import com.construction.cms.inventory.repository.StockTransactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class InventoryService {

    private final MaterialRepository materialRepo;
    private final InventoryBalanceRepository balanceRepo;
    private final StockTransactionRepository txRepo;

    public InventoryService(
            MaterialRepository materialRepo,
            InventoryBalanceRepository balanceRepo,
            StockTransactionRepository txRepo
    ) {
        this.materialRepo = materialRepo;
        this.balanceRepo = balanceRepo;
        this.txRepo = txRepo;
    }

    @Transactional(readOnly = true)
    public List<MaterialBalanceResponse> listMaterialsWithBalances(UUID companyId) {
        Map<UUID, BigDecimal> balances = balanceRepo.findByCompanyId(companyId).stream()
                .collect(Collectors.toMap(InventoryBalance::getMaterialId, InventoryBalance::getAvailableQuantity));

        return materialRepo.findByCompanyIdOrderByNameAsc(companyId).stream()
                .map(m -> {
                    BigDecimal avail = balances.getOrDefault(m.getId(), BigDecimal.ZERO);
                    boolean low = avail.compareTo(m.getMinimumStock()) <= 0 && m.getMinimumStock().compareTo(BigDecimal.ZERO) > 0;
                    return new MaterialBalanceResponse(
                            m.getId(), m.getMaterialCode(), m.getName(), m.getCategory(),
                            m.getUnit(), m.getMinimumStock(), m.getDefaultRate(), avail, low
                    );
                })
                .toList();
    }

    @Transactional
    public Material createMaterial(UUID companyId, MaterialRequest req) {
        long count = materialRepo.countByCompanyId(companyId) + 1;
        Material m = new Material();
        m.setCompanyId(companyId);
        m.setMaterialCode(String.format("MAT-%04d", count));
        m.setName(req.name().trim());
        m.setCategory(req.category().trim());
        m.setUnit(req.unit().trim());
        m.setMinimumStock(req.minimumStock() != null ? req.minimumStock() : BigDecimal.ZERO);
        m.setDefaultRate(req.defaultRate() != null ? req.defaultRate() : BigDecimal.ZERO);
        Material saved = materialRepo.save(m);

        InventoryBalance balance = new InventoryBalance();
        balance.setCompanyId(companyId);
        balance.setMaterialId(saved.getId());
        balance.setAvailableQuantity(BigDecimal.ZERO);
        balanceRepo.save(balance);
        return saved;
    }

    @Transactional
    public StockTransactionResponse stockIn(UUID companyId, UUID userId, StockMovementRequest req) {
        Material m = findMaterial(companyId, req.materialId());
        InventoryBalance balance = getOrCreateBalanceForUpdate(companyId, m.getId());
        balance.setAvailableQuantity(balance.getAvailableQuantity().add(req.quantity()));
        balance.setUpdatedAt(Instant.now());
        balanceRepo.save(balance);

        return recordTx(companyId, userId, m, req.projectId(), "STOCK_IN", req.quantity(), req.notes());
    }

    @Transactional
    public StockTransactionResponse issueToSite(UUID companyId, UUID userId, StockMovementRequest req) {
        Material m = findMaterial(companyId, req.materialId());
        InventoryBalance balance = getOrCreateBalanceForUpdate(companyId, m.getId());

        if (balance.getAvailableQuantity().compareTo(req.quantity()) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Insufficient stock for " + m.getName() + ". Available: " + balance.getAvailableQuantity() + " " + m.getUnit());
        }

        balance.setAvailableQuantity(balance.getAvailableQuantity().subtract(req.quantity()));
        balance.setUpdatedAt(Instant.now());
        balanceRepo.save(balance);

        return recordTx(companyId, userId, m, req.projectId(), "ISSUE_TO_PROJECT", req.quantity(), req.notes());
    }

    @Transactional(readOnly = true)
    public List<StockTransactionResponse> listRecentTransactions(UUID companyId) {
        Map<UUID, String> matNames = materialRepo.findByCompanyIdOrderByNameAsc(companyId).stream()
                .collect(Collectors.toMap(Material::getId, Material::getName));

        return txRepo.findTop50ByCompanyIdOrderByCreatedAtDesc(companyId).stream()
                .map(tx -> new StockTransactionResponse(
                        tx.getId(), tx.getMaterialId(), matNames.getOrDefault(tx.getMaterialId(), "Material"),
                        tx.getProjectId(), tx.getTransactionType(), tx.getQuantity(), tx.getUnit(),
                        tx.getNotes(), tx.getCreatedAt()
                ))
                .toList();
    }

    private Material findMaterial(UUID companyId, UUID materialId) {
        return materialRepo.findByIdAndCompanyId(materialId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Material not found"));
    }

    private InventoryBalance getOrCreateBalanceForUpdate(UUID companyId, UUID materialId) {
        return balanceRepo.findForUpdate(companyId, materialId)
                .orElseGet(() -> {
                    InventoryBalance b = new InventoryBalance();
                    b.setCompanyId(companyId);
                    b.setMaterialId(materialId);
                    b.setAvailableQuantity(BigDecimal.ZERO);
                    return balanceRepo.save(b);
                });
    }

    private StockTransactionResponse recordTx(
            UUID companyId, UUID userId, Material m, UUID projectId, String type, BigDecimal qty, String notes
    ) {
        StockTransaction tx = new StockTransaction();
        tx.setCompanyId(companyId);
        tx.setMaterialId(m.getId());
        tx.setProjectId(projectId);
        tx.setTransactionType(type);
        tx.setQuantity(qty);
        tx.setUnit(m.getUnit());
        tx.setNotes(notes);
        tx.setCreatedBy(userId);
        StockTransaction saved = txRepo.save(tx);

        return new StockTransactionResponse(
                saved.getId(), m.getId(), m.getName(), saved.getProjectId(),
                saved.getTransactionType(), saved.getQuantity(), saved.getUnit(),
                saved.getNotes(), saved.getCreatedAt()
        );
    }
}
