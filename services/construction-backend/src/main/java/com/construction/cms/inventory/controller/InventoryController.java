package com.construction.cms.inventory.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.inventory.dto.InventoryDtos.*;
import com.construction.cms.inventory.entity.Material;
import com.construction.cms.inventory.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/materials")
    public ApiResponse<List<MaterialBalanceResponse>> listMaterials(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(inventoryService.listMaterialsWithBalances(principal.getCompanyId()));
    }

    @PostMapping("/materials")
    public ApiResponse<Material> createMaterial(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody MaterialRequest request
    ) {
        return ApiResponse.ok("Material added", inventoryService.createMaterial(principal.getCompanyId(), request));
    }

    @PostMapping("/inventory/stock-in")
    public ApiResponse<StockTransactionResponse> stockIn(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody StockMovementRequest request
    ) {
        return ApiResponse.ok("Stock added",
                inventoryService.stockIn(principal.getCompanyId(), principal.getUserId(), request));
    }

    @PostMapping("/inventory/issue")
    public ApiResponse<StockTransactionResponse> issueToSite(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody StockMovementRequest request
    ) {
        return ApiResponse.ok("Material issued to site",
                inventoryService.issueToSite(principal.getCompanyId(), principal.getUserId(), request));
    }

    @GetMapping("/inventory/transactions")
    public ApiResponse<List<StockTransactionResponse>> listTransactions(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(inventoryService.listRecentTransactions(principal.getCompanyId()));
    }
}
